package com.lifestack.report.dto;

import com.lifestack.goal.entity.GoalStatus;
import java.time.LocalDate;
import java.util.UUID;

public record WeeklyGoalProgressDto(
        UUID id,
        String title,
        GoalStatus status,
        LocalDate targetDate,
        double progressPercentage,
        int completedMilestones,
        int totalMilestones
) {
}
