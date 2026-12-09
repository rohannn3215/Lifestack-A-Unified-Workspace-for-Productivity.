package com.lifestack.task.repository;

import com.lifestack.task.entity.TaskEntity;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<TaskEntity, UUID>, JpaSpecificationExecutor<TaskEntity> {

    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);

    List<TaskEntity> findByUserIdAndTaskDateOrderByCreatedAtDesc(UUID userId, LocalDate taskDate);

    List<TaskEntity> findByUserIdAndIsDailyTrueAndRecurrenceGroupIdIsNotNullOrderByTaskDateAscCreatedAtAsc(UUID userId);

    List<TaskEntity> findByUserIdAndRecurrenceGroupId(UUID userId, UUID recurrenceGroupId);

    boolean existsByRecurrenceGroupIdAndTaskDate(UUID recurrenceGroupId, LocalDate taskDate);

    List<TaskEntity> findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(
            UUID userId,
            LocalDate startDate,
            LocalDate endDate
    );

    @Query("""
            SELECT t.taskDate AS date,
                   COUNT(t) AS totalCount,
                   COUNT(CASE WHEN t.status = com.lifestack.task.entity.TaskStatus.COMPLETED THEN 1 END) AS completedCount
            FROM TaskEntity t
            WHERE t.userId = :userId
            GROUP BY t.taskDate
            ORDER BY t.taskDate ASC
            """)
    List<DailyTaskStats> findDailyTaskStatsByDate(@Param("userId") UUID userId);

    interface DailyTaskStats {
        LocalDate getDate();

        long getTotalCount();

        long getCompletedCount();
    }
}
