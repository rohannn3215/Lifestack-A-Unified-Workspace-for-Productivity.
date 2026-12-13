package com.lifestack.admin.service;

import com.lifestack.admin.dto.AdminActivityDto;
import com.lifestack.admin.dto.AdminOverviewResponse;
import com.lifestack.admin.dto.AdminUserDto;
import com.lifestack.admin.entity.UserActivityLogEntity;
import com.lifestack.admin.repository.UserActivityLogRepository;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.auth.service.LifeStackUserDetails;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final UserActivityLogRepository activityLogRepository;
    private final JdbcTemplate jdbcTemplate;

    public AdminService(
            UserRepository userRepository,
            UserActivityLogRepository activityLogRepository,
            JdbcTemplate jdbcTemplate
    ) {
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        List<UserEntity> allUsers = userRepository.findAllByOrderByLastLoginAtDescCreatedAtDesc();
        Map<UUID, UserEntity> userById = allUsers.stream()
                .collect(Collectors.toMap(UserEntity::getId, Function.identity()));

        Map<UUID, long[]> taskStats = queryTaskCountsByUser();
        Map<UUID, Long> jobCounts = queryCountsByUser("SELECT user_id, COUNT(*) FROM job_applications GROUP BY user_id");
        Map<UUID, Long> goalCounts = queryCountsByUser("SELECT user_id, COUNT(*) FROM goals GROUP BY user_id");
        Map<UUID, Long> techCounts = queryCountsByUser("SELECT user_id, COUNT(*) FROM technologies GROUP BY user_id");
        Map<UUID, Long> codeCounts = queryCountsByUser("SELECT user_id, COUNT(*) FROM code_files WHERE type = 'FILE' GROUP BY user_id");

        Instant startOfTodayUtc = LocalDate.now(ZoneOffset.UTC).atStartOfDay(ZoneOffset.UTC).toInstant();
        long activeToday = allUsers.stream()
                .filter(u -> u.getLastLoginAt() != null && !u.getLastLoginAt().isBefore(startOfTodayUtc))
                .count();
        long totalLogins = allUsers.stream().mapToLong(UserEntity::getLoginCount).sum();

        List<AdminUserDto> userDtos = allUsers.stream().map(user -> {
            UUID id = user.getId();
            long[] tStats = taskStats.getOrDefault(id, new long[]{0L, 0L});
            return new AdminUserDto(
                    id,
                    user.getEmail(),
                    LifeStackUserDetails.resolveDisplayName(user.getDisplayName(), user.getEmail()),
                    user.getRole(),
                    user.getAuthProvider(),
                    user.getLoginCount(),
                    user.getLastLoginAt(),
                    user.getCreatedAt(),
                    tStats[0],
                    tStats[1],
                    jobCounts.getOrDefault(id, 0L),
                    goalCounts.getOrDefault(id, 0L),
                    techCounts.getOrDefault(id, 0L),
                    codeCounts.getOrDefault(id, 0L)
            );
        }).toList();

        List<UserActivityLogEntity> logs = activityLogRepository.findTop40ByOrderByCreatedAtDesc();
        List<AdminActivityDto> activityDtos = logs.stream().map(entry -> {
            UserEntity actor = userById.get(entry.getUserId());
            String email = actor != null ? actor.getEmail() : "unknown";
            String name = actor != null
                    ? LifeStackUserDetails.resolveDisplayName(actor.getDisplayName(), actor.getEmail())
                    : "User";
            return new AdminActivityDto(
                    entry.getId(),
                    entry.getUserId(),
                    email,
                    name,
                    entry.getActionType(),
                    entry.getDescription(),
                    entry.getCreatedAt()
            );
        }).toList();

        return new AdminOverviewResponse(allUsers.size(), activeToday, totalLogins, userDtos, activityDtos);
    }

    private Map<UUID, long[]> queryTaskCountsByUser() {
        Map<UUID, long[]> map = new HashMap<>();
        jdbcTemplate.query(
                "SELECT user_id, COUNT(*) AS total_cnt, COUNT(*) FILTER (WHERE status = 'COMPLETED') AS done_cnt "
                        + "FROM tasks GROUP BY user_id",
                rs -> {
                    UUID uid = rs.getObject("user_id", UUID.class);
                    map.put(uid, new long[]{rs.getLong("total_cnt"), rs.getLong("done_cnt")});
                }
        );
        return map;
    }

    private Map<UUID, Long> queryCountsByUser(String sql) {
        Map<UUID, Long> map = new HashMap<>();
        jdbcTemplate.query(sql, rs -> {
            UUID uid = rs.getObject(1, UUID.class);
            map.put(uid, rs.getLong(2));
        });
        return map;
    }
}
