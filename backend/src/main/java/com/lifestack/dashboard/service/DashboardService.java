package com.lifestack.dashboard.service;

import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.auth.service.LifeStackUserDetails;
import com.lifestack.codevault.dto.CodeBrowserResponse;
import com.lifestack.codevault.service.CodeVaultService;
import com.lifestack.dashboard.dto.DashboardOverviewResponse;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.service.GoalService;
import com.lifestack.learning.dto.LearningOverviewResponse;
import com.lifestack.learning.service.LearningService;
import com.lifestack.report.dto.WeeklyReportResponse;
import com.lifestack.report.service.WeeklyReportService;
import com.lifestack.task.dto.TaskListResponse;
import com.lifestack.task.service.TaskService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final CurrentUserService currentUserService;
    private final TaskService taskService;
    private final GoalService goalService;
    private final LearningService learningService;
    private final CodeVaultService codeVaultService;
    private final WeeklyReportService weeklyReportService;

    public DashboardService(
            CurrentUserService currentUserService,
            TaskService taskService,
            GoalService goalService,
            LearningService learningService,
            CodeVaultService codeVaultService,
            WeeklyReportService weeklyReportService
    ) {
        this.currentUserService = currentUserService;
        this.taskService = taskService;
        this.goalService = goalService;
        this.learningService = learningService;
        this.codeVaultService = codeVaultService;
        this.weeklyReportService = weeklyReportService;
    }

    @Transactional(readOnly = true)
    public DashboardOverviewResponse getOverview(LocalDate clientDate) {
        LocalDate effectiveDate = clientDate != null ? clientDate : LocalDate.now();
        UserEntity currentUser = currentUserService.getCurrentUser();
        String userEmail = currentUser.getEmail();
        String displayName = LifeStackUserDetails.resolveDisplayName(currentUser.getDisplayName(), userEmail);
        TaskListResponse today = taskService.getToday(effectiveDate);
        List<GoalResponse> activeGoals = goalService.getGoals(GoalStatus.ACTIVE);
        LearningOverviewResponse learning = learningService.getAllTechnologies();
        CodeBrowserResponse codeBrowser = codeVaultService.browse(null, null);
        WeeklyReportResponse weekly = weeklyReportService.getWeeklyReport(effectiveDate);

        return new DashboardOverviewResponse(
                userEmail,
                displayName,
                effectiveDate,
                today.summary(),
                today.tasks(),
                activeGoals,
                learning,
                codeBrowser.recentFiles(),
                weekly
        );
    }

    @Transactional(readOnly = true)
    public TaskListResponse getToday(LocalDate clientDate) {
        return taskService.getToday(clientDate);
    }

    @Transactional(readOnly = true)
    public WeeklyReportResponse getWeekly(LocalDate clientDate) {
        return weeklyReportService.getWeeklyReport(clientDate);
    }
}
