package com.lifestack.goal.dto;

import com.lifestack.goal.entity.GoalEntity;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.entity.MilestoneEntity;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GoalResponse(
        UUID id,
        String title,
        String description,
        LocalDate targetDate,
        GoalStatus status,
        double progressPercentage,
        int completedWeight,
        int totalWeight,
        int totalMilestones,
        int completedMilestones,
        List<MilestoneResponse> milestones,
        Instant createdAt,
        Instant updatedAt
) {
    public static GoalResponse from(GoalEntity goal) {
        List<MilestoneEntity> items = goal.getMilestones();
        int totalWeight = items.stream().mapToInt(MilestoneEntity::getWeight).sum();
        int completedWeight = items.stream()
                .filter(MilestoneEntity::isCompleted)
                .mapToInt(MilestoneEntity::getWeight)
                .sum();
        int completedCount = (int) items.stream().filter(MilestoneEntity::isCompleted).count();
        double progress = totalWeight == 0
                ? (goal.getStatus() == GoalStatus.COMPLETED ? 100.0 : 0.0)
                : Math.round((completedWeight * 1000.0) / totalWeight) / 10.0;

        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getDescription(),
                goal.getTargetDate(),
                goal.getStatus(),
                progress,
                completedWeight,
                totalWeight,
                items.size(),
                completedCount,
                items.stream().map(MilestoneResponse::from).toList(),
                goal.getCreatedAt(),
                goal.getUpdatedAt()
        );
    }
}
