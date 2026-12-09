package com.lifestack.task.dto;

import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskPriority;
import com.lifestack.task.entity.TaskStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TaskResponse(
        UUID id,
        String title,
        String description,
        LocalDate taskDate,
        TaskStatus status,
        TaskPriority priority,
        boolean isDaily,
        Instant completedAt,
        Instant createdAt,
        Instant updatedAt,
        TaskCelebrationDto celebration
) {
    public static TaskResponse from(TaskEntity entity) {
        return from(entity, null);
    }

    public static TaskResponse from(TaskEntity entity, TaskCelebrationDto celebration) {
        return new TaskResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getTaskDate(),
                entity.getStatus(),
                entity.getPriority(),
                entity.isDaily(),
                entity.getCompletedAt(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                celebration
        );
    }
}
