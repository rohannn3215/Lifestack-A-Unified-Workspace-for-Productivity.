package com.lifestack.dashboard.service;

import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.auth.service.LifeStackUserDetails;
import com.lifestack.codevault.dto.CodeBrowserResponse;
import com.lifestack.codevault.service.CodeVaultService;
import com.lifestack.dashboard.dto.DashboardOverviewResponse;
import com.lifestack.dashboard.dto.StreakDayDto;
import com.lifestack.dashboard.dto.StreakPeriodDto;
import com.lifestack.dashboard.dto.StreakSummaryDto;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.service.GoalService;
import com.lifestack.learning.dto.LearningOverviewResponse;
import com.lifestack.learning.service.LearningService;
import com.lifestack.report.dto.WeeklyReportResponse;
import com.lifestack.report.service.WeeklyReportService;
import com.lifestack.task.dto.TaskListResponse;
import com.lifestack.task.repository.TaskRepository;
import com.lifestack.task.service.TaskService;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final CurrentUserService currentUserService;
    private final TaskService taskService;
    private final TaskRepository taskRepository;
    private final GoalService goalService;
    private final LearningService learningService;
    private final CodeVaultService codeVaultService;
    private final WeeklyReportService weeklyReportService;

    public DashboardService(
            CurrentUserService currentUserService,
            TaskService taskService,
            TaskRepository taskRepository,
            GoalService goalService,
            LearningService learningService,
            CodeVaultService codeVaultService,
            WeeklyReportService weeklyReportService
    ) {
        this.currentUserService = currentUserService;
        this.taskService = taskService;
        this.taskRepository = taskRepository;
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
        StreakSummaryDto streakSummary = buildStreakSummary(currentUser.getId(), effectiveDate);

        return new DashboardOverviewResponse(
                userEmail,
                displayName,
                effectiveDate,
                today.summary(),
                today.tasks(),
                activeGoals,
                learning,
                codeBrowser.recentFiles(),
                weekly,
                streakSummary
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

    StreakSummaryDto buildStreakSummary(UUID userId, LocalDate today) {
        List<TaskRepository.DailyTaskStats> rows = taskRepository.findDailyTaskStatsByDate(userId);
        Map<LocalDate, TaskRepository.DailyTaskStats> statsByDate = new LinkedHashMap<>();
        Map<LocalDate, Long> completedCountsByDate = new LinkedHashMap<>();
        for (TaskRepository.DailyTaskStats row : rows) {
            if (row.getDate() != null) {
                statsByDate.put(row.getDate(), row);
                if (row.getCompletedCount() > 0) {
                    completedCountsByDate.put(row.getDate(), row.getCompletedCount());
                }
            }
        }

        // Compute streak periods & max streak across all historical active days (>= 1 completed task)
        List<StreakPeriodDto> allPeriods = new ArrayList<>();
        LocalDate runStart = null;
        LocalDate prevDate = null;
        int runLength = 0;

        for (LocalDate date : completedCountsByDate.keySet()) {
            if (date.isAfter(today)) {
                continue;
            }
            if (prevDate != null && date.equals(prevDate.plusDays(1))) {
                runLength++;
            } else {
                if (runStart != null) {
                    allPeriods.add(new StreakPeriodDto(runLength, runStart, prevDate));
                }
                runStart = date;
                runLength = 1;
            }
            prevDate = date;
        }
        if (runStart != null) {
            allPeriods.add(new StreakPeriodDto(runLength, runStart, prevDate));
        }

        StreakPeriodDto maxPeriod = null;
        for (StreakPeriodDto period : allPeriods) {
            if (maxPeriod == null || period.days() >= maxPeriod.days()) {
                maxPeriod = period;
            }
        }

        // Current active streak: active today or continuing from yesterday
        int currentStreak = 0;
        LocalDate cursor = completedCountsByDate.containsKey(today)
                ? today
                : (completedCountsByDate.containsKey(today.minusDays(1)) ? today.minusDays(1) : null);
        while (cursor != null && completedCountsByDate.containsKey(cursor)) {
            currentStreak++;
            cursor = cursor.minusDays(1);
        }

        // Most recent streak periods for history (newest first, up to 5)
        List<StreakPeriodDto> history = new ArrayList<>(allPeriods);
        Collections.reverse(history);
        if (history.size() > 5) {
            history = history.subList(0, 5);
        }

        // Emit per-date task stats for every recorded date up to today (plus future dates with tasks)
        List<StreakDayDto> calendarDays = new ArrayList<>();
        for (TaskRepository.DailyTaskStats row : statsByDate.values()) {
            LocalDate date = row.getDate();
            long total = row.getTotalCount();
            long completed = date.isAfter(today) ? 0 : row.getCompletedCount();
            calendarDays.add(new StreakDayDto(date, total, completed, dayStatusLevel(total, completed)));
        }

        return new StreakSummaryDto(
                currentStreak,
                maxPeriod != null ? maxPeriod.days() : 0,
                maxPeriod != null ? maxPeriod.startDate() : null,
                maxPeriod != null ? maxPeriod.endDate() : null,
                (int) completedCountsByDate.keySet().stream().filter(d -> !d.isAfter(today)).count(),
                calendarDays,
                history
        );
    }

    /**
     * 0 = no completed tasks yet, 1 = streak active (partial completion -> yellow), 2 = all tasks completed (-> green).
     */
    private int dayStatusLevel(long total, long completed) {
        if (completed <= 0) return 0;
        if (total > 0 && completed >= total) return 2;
        return 1;
    }
}
