package com.lifestack.sync;

import java.time.Instant;

public record BackupStatusResponse(
        boolean enabled,
        String targetDatabase,
        String status,
        Instant lastSyncAt,
        long lastSyncedRows,
        String lastError
) {
}
