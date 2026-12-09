package com.lifestack.badge.dto;

public record BadgeProgressDto(
        String periodKey,
        String label,
        long plannedTasks,
        long completedTasks,
        long remainingTasks,
        boolean earned,
        boolean periodEnded
) {
}
