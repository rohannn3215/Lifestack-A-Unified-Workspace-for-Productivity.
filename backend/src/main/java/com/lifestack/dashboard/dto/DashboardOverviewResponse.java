package com.lifestack.dashboard.dto;

import com.lifestack.codevault.dto.CodeFileSummaryResponse;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.learning.dto.LearningOverviewResponse;
import com.lifestack.report.dto.WeeklyReportResponse;
import com.lifestack.task.dto.TaskResponse;
import com.lifestack.task.dto.TaskSummaryDto;
import java.time.LocalDate;
import java.util.List;

public record DashboardOverviewResponse(
        String userEmail,
        String displayName,
        LocalDate currentDate,
        TaskSummaryDto todaySummary,
        List<TaskResponse> todayTasks,
        List<GoalResponse> activeGoals,
        LearningOverviewResponse learningOverview,
        List<CodeFileSummaryResponse> recentCodeFiles,
        WeeklyReportResponse weeklySummary,
        StreakSummaryDto streakSummary
) {
}
