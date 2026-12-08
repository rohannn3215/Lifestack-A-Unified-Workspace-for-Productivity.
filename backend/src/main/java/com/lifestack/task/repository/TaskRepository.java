package com.lifestack.task.repository;

import com.lifestack.task.entity.TaskEntity;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface TaskRepository extends JpaRepository<TaskEntity, UUID>, JpaSpecificationExecutor<TaskEntity> {

    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);

    List<TaskEntity> findByUserIdAndTaskDateOrderByCreatedAtDesc(UUID userId, LocalDate taskDate);

    List<TaskEntity> findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(
            UUID userId,
            LocalDate startDate,
            LocalDate endDate
    );
}
