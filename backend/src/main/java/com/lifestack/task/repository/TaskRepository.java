package com.lifestack.task.repository;

import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskPriority;
import com.lifestack.task.entity.TaskStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<TaskEntity, UUID> {

    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);

    List<TaskEntity> findByUserIdAndTaskDateOrderByCreatedAtDesc(UUID userId, LocalDate taskDate);

    List<TaskEntity> findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(
            UUID userId,
            LocalDate startDate,
            LocalDate endDate
    );

    @Query("""
            SELECT t FROM TaskEntity t
            WHERE t.userId = :userId
              AND (:taskDate IS NULL OR t.taskDate = :taskDate)
              AND (:startDate IS NULL OR t.taskDate >= :startDate)
              AND (:endDate IS NULL OR t.taskDate <= :endDate)
              AND (:status IS NULL OR t.status = :status)
              AND (:priority IS NULL OR t.priority = :priority)
            ORDER BY t.taskDate DESC, t.createdAt DESC
            """)
    List<TaskEntity> findFiltered(
            @Param("userId") UUID userId,
            @Param("taskDate") LocalDate taskDate,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") TaskStatus status,
            @Param("priority") TaskPriority priority
    );
}
