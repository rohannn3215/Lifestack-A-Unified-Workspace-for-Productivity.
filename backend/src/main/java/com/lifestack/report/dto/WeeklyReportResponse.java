package com.lifestack.report.dto;

import java.time.LocalDate;
import java.util.List;

public record WeeklyReportResponse(
        LocalDate weekStart,
        LocalDate weekEnd,
        long totalPlannedTasks,
        long completedTasks,
        long pendingTasks,
        long cancelledTasks,
        double weeklyCompletionPercentage,
        List<DailyProductivityDto> dailyBreakdown,
        List<WeeklyGoalProgressDto> goalsProgressed,
        List<WeeklyTechnologyStudiedDto> technologiesStudied,
        List<WeeklyTopicCompletedDto> completedTopics,
        List<String> weeklyAchievements
) {
}
