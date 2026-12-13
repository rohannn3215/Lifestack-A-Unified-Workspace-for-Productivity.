package com.lifestack.sync;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Mirrors all application tables from the primary datasource (Neon deployed DB)
 * into a configured local PostgreSQL backup datasource whenever BACKUP_DATABASE_URL is set.
 * Disabled cleanly in production environments where no local backup target is configured.
 */
@Service
public class BackupSyncService {

    private static final Logger log = LoggerFactory.getLogger(BackupSyncService.class);

    private static final List<String> TABLES_INSERT_ORDER = List.of(
            "users",
            "tasks",
            "goals",
            "milestones",
            "technologies",
            "technology_topics",
            "code_files",
            "earned_badges",
            "job_applications",
            "user_activity_logs"
    );

    private final DataSource primaryDataSource;
    private final BackupProperties backupProperties;

    private final AtomicBoolean syncInProgress = new AtomicBoolean(false);
    private final AtomicBoolean schemaMigrated = new AtomicBoolean(false);
    private final ScheduledExecutorService debounceExecutor = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "lifestack-backup-sync");
        t.setDaemon(true);
        return t;
    });

    private volatile ScheduledFuture<?> pendingSync;
    private volatile Instant lastSyncAt;
    private volatile String lastStatus = "IDLE";
    private volatile long lastSyncedRows = 0L;
    private volatile String lastError = null;

    public BackupSyncService(DataSource primaryDataSource, BackupProperties backupProperties) {
        this.primaryDataSource = primaryDataSource;
        this.backupProperties = backupProperties;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        if (!backupProperties.isEnabled()) {
            lastStatus = "DISABLED";
            log.info("Local backup DB sync is disabled (BACKUP_DATABASE_URL not set).");
            return;
        }
        debounceExecutor.submit(this::syncNow);
    }

    @Scheduled(
            fixedDelayString = "${app.backup.interval-ms:120000}",
            initialDelayString = "${app.backup.interval-ms:120000}"
    )
    public void scheduledSync() {
        if (backupProperties.isEnabled()) {
            syncNow();
        }
    }

    public void scheduleDebouncedSync() {
        if (!backupProperties.isEnabled()) {
            return;
        }
        synchronized (this) {
            if (pendingSync != null && !pendingSync.isDone()) {
                pendingSync.cancel(false);
            }
            pendingSync = debounceExecutor.schedule(this::syncNow, 1500, TimeUnit.MILLISECONDS);
        }
    }

    public BackupStatusResponse getStatus() {
        return new BackupStatusResponse(
                backupProperties.isEnabled(),
                sanitizeTarget(backupProperties.getUrl()),
                backupProperties.isEnabled() ? lastStatus : "DISABLED",
                lastSyncAt,
                lastSyncedRows,
                lastError
        );
    }

    public synchronized BackupStatusResponse syncNow() {
        if (!backupProperties.isEnabled()) {
            lastStatus = "DISABLED";
            return getStatus();
        }
        if (!syncInProgress.compareAndSet(false, true)) {
            return getStatus();
        }

        try {
            DriverManagerDataSource backupDataSource = createBackupDataSource();
            if (isSameDatabase(primaryDataSource, backupProperties.getUrl())) {
                lastStatus = "SKIPPED";
                lastError = "Primary and backup database URLs are identical.";
                log.warn(lastError);
                return getStatus();
            }

            if (schemaMigrated.compareAndSet(false, true)) {
                Flyway.configure()
                        .dataSource(backupDataSource)
                        .locations("classpath:db/migration")
                        .baselineOnMigrate(true)
                        .load()
                        .migrate();
            }

            long totalRows = replicateAllTables(primaryDataSource, backupDataSource);
            lastSyncAt = Instant.now();
            lastSyncedRows = totalRows;
            lastError = null;
            lastStatus = "SUCCESS";
            log.info("Synced {} rows from primary database to local backup {}.", totalRows, sanitizeTarget(backupProperties.getUrl()));
        } catch (Exception ex) {
            schemaMigrated.set(false);
            lastStatus = "FAILED";
            lastError = ex.getMessage();
            log.warn("Local backup DB sync failed: {}", ex.getMessage());
        } finally {
            syncInProgress.set(false);
        }
        return getStatus();
    }

    private long replicateAllTables(DataSource primary, DataSource backup) throws SQLException {
        Map<String, TableSnapshot> snapshots = new HashMap<>();
        try (Connection primaryConn = primary.getConnection()) {
            primaryConn.setReadOnly(true);
            for (String table : TABLES_INSERT_ORDER) {
                snapshots.put(table, readTableSnapshot(primaryConn, table));
            }
        }

        long totalRows = 0L;
        try (Connection backupConn = backup.getConnection()) {
            boolean prevAutoCommit = backupConn.getAutoCommit();
            backupConn.setAutoCommit(false);
            try {
                try (Statement stmt = backupConn.createStatement()) {
                    stmt.execute(
                            "TRUNCATE TABLE user_activity_logs, job_applications, earned_badges, code_files, "
                                    + "technology_topics, technologies, milestones, goals, tasks, users "
                                    + "RESTART IDENTITY CASCADE"
                    );
                }

                for (String table : TABLES_INSERT_ORDER) {
                    TableSnapshot snapshot = snapshots.get(table);
                    if (snapshot != null && !snapshot.rows().isEmpty()) {
                        List<Object[]> orderedRows = "code_files".equals(table)
                                ? sortCodeFileRowsByParent(snapshot.columns(), snapshot.rows())
                                : snapshot.rows();
                        insertRows(backupConn, table, snapshot.columns(), orderedRows);
                        totalRows += orderedRows.size();
                    }
                }
                backupConn.commit();
            } catch (Exception ex) {
                backupConn.rollback();
                throw ex;
            } finally {
                backupConn.setAutoCommit(prevAutoCommit);
            }
        }
        return totalRows;
    }

    private TableSnapshot readTableSnapshot(Connection conn, String table) throws SQLException {
        List<String> columns = new ArrayList<>();
        List<Object[]> rows = new ArrayList<>();
        try (Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery("SELECT * FROM " + table)) {
            ResultSetMetaData meta = rs.getMetaData();
            int count = meta.getColumnCount();
            for (int i = 1; i <= count; i++) {
                columns.add(meta.getColumnName(i));
            }
            while (rs.next()) {
                Object[] row = new Object[count];
                for (int i = 1; i <= count; i++) {
                    row[i - 1] = rs.getObject(i);
                }
                rows.add(row);
            }
        }
        return new TableSnapshot(columns, rows);
    }

    private void insertRows(Connection conn, String table, List<String> columns, List<Object[]> rows)
            throws SQLException {
        String placeholders = String.join(", ", columns.stream().map(c -> "?").toList());
        String colNames = String.join(", ", columns);
        String sql = "INSERT INTO " + table + " (" + colNames + ") VALUES (" + placeholders + ")";

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (Object[] row : rows) {
                for (int i = 0; i < columns.size(); i++) {
                    ps.setObject(i + 1, row[i]);
                }
                ps.addBatch();
            }
            ps.executeBatch();
        }
    }

    /**
     * Ensures parent folders in code_files are inserted before nested children (self-FK).
     */
    static List<Object[]> sortCodeFileRowsByParent(List<String> columns, List<Object[]> rows) {
        int idIdx = columns.indexOf("id");
        int parentIdx = columns.indexOf("parent_id");
        if (idIdx < 0 || parentIdx < 0 || rows.size() <= 1) {
            return rows;
        }

        List<Object[]> remaining = new ArrayList<>(rows);
        List<Object[]> ordered = new ArrayList<>(rows.size());
        Set<UUID> insertedIds = new HashSet<>();

        while (!remaining.isEmpty()) {
            List<Object[]> nextRemaining = new ArrayList<>();
            boolean progressed = false;
            for (Object[] row : remaining) {
                Object parentVal = row[parentIdx];
                if (parentVal == null || (parentVal instanceof UUID parentUuid && insertedIds.contains(parentUuid))) {
                    ordered.add(row);
                    if (row[idIdx] instanceof UUID idUuid) {
                        insertedIds.add(idUuid);
                    }
                    progressed = true;
                } else {
                    nextRemaining.add(row);
                }
            }
            if (!progressed) {
                ordered.addAll(nextRemaining);
                break;
            }
            remaining = nextRemaining;
        }
        return ordered;
    }

    private DriverManagerDataSource createBackupDataSource() {
        DriverManagerDataSource ds = new DriverManagerDataSource();
        ds.setDriverClassName("org.postgresql.Driver");
        ds.setUrl(backupProperties.getUrl().trim());
        ds.setUsername(backupProperties.getUsername());
        ds.setPassword(backupProperties.getPassword());
        return ds;
    }

    private boolean isSameDatabase(DataSource primary, String backupUrl) {
        try (Connection conn = primary.getConnection()) {
            String primaryUrl = conn.getMetaData().getURL();
            return Objects.equals(stripQuery(primaryUrl), stripQuery(backupUrl));
        } catch (SQLException ex) {
            return false;
        }
    }

    private String stripQuery(String jdbcUrl) {
        if (jdbcUrl == null) return "";
        int q = jdbcUrl.indexOf('?');
        return (q >= 0 ? jdbcUrl.substring(0, q) : jdbcUrl).trim().toLowerCase();
    }

    private String sanitizeTarget(String url) {
        if (url == null || url.isBlank()) return "Not configured";
        return stripQuery(url).replace("jdbc:postgresql://", "");
    }

    private record TableSnapshot(List<String> columns, List<Object[]> rows) {
    }
}
