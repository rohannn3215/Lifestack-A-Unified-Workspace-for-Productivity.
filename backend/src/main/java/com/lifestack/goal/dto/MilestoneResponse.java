package com.lifestack.goal.dto;

import com.lifestack.goal.entity.MilestoneEntity;
import java.time.Instant;
import java.util.UUID;

public record MilestoneResponse(
        UUID id,
        UUID goalId,
        String title,
        int weight,
        boolean isCompleted,
        Instant createdAt,
        Instant updatedAt
) {
    public static MilestoneResponse from(MilestoneEntity entity) {
        return new MilestoneResponse(
                entity.getId(),
                entity.getGoal().getId(),
                entity.getTitle(),
                entity.getWeight(),
                entity.isCompleted(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
