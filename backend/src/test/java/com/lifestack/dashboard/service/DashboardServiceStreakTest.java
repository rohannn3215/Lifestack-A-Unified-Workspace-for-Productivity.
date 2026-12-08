package com.lifestack.dashboard.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.codevault.service.CodeVaultService;
import com.lifestack.dashboard.dto.StreakSummaryDto;
import com.lifestack.goal.service.GoalService;
import com.lifestack.learning.service.LearningService;
import com.lifestack.report.service.WeeklyReportService;
import com.lifestack.task.repository.TaskRepository;
import com.lifestack.task.service.TaskService;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DashboardServiceStreakTest {

    @Mock
    private CurrentUserService currentUserService;
    @Mock
    private TaskService taskService;
    @Mock
    private TaskRepository taskRepository;
    @Mock
    private GoalService goalService;
    @Mock
    private LearningService learningService;
    @Mock
    private CodeVaultService codeVaultService;
    @Mock
    private WeeklyReportService weeklyReportService;

    @InjectMocks
    private DashboardService dashboardService;

    @Test
    void computesCurrentAndMaxStreakFromCompletedTaskDays() {
        UUID userId = UUID.randomUUID();
        LocalDate today = LocalDate.of(2026, 12, 9);

        List<TaskRepository.DailyTaskStats> counts = List.of(
                row(LocalDate.of(2026, 11, 10), 2, 2), // all completed -> level 2 (green)
                row(LocalDate.of(2026, 11, 11), 3, 1), // partial -> level 1 (yellow)
                row(LocalDate.of(2026, 11, 12), 4, 4),
                row(LocalDate.of(2026, 11, 13), 2, 1),
                row(LocalDate.of(2026, 12, 8), 3, 3),
                row(LocalDate.of(2026, 12, 9), 2, 1)
        );
        when(taskRepository.findDailyTaskStatsByDate(userId)).thenReturn(counts);

        StreakSummaryDto summary = dashboardService.buildStreakSummary(userId, today);

        assertThat(summary.currentStreakDays()).isEqualTo(2);
        assertThat(summary.maxStreakDays()).isEqualTo(4);
        assertThat(summary.maxStreakStart()).isEqualTo(LocalDate.of(2026, 11, 10));
        assertThat(summary.maxStreakEnd()).isEqualTo(LocalDate.of(2026, 11, 13));
        assertThat(summary.totalActiveDays()).isEqualTo(6);
        assertThat(summary.streakHistory()).hasSize(2);
        assertThat(summary.calendarDays()).hasSize(6);
        assertThat(summary.calendarDays().get(0).level()).isEqualTo(2);
        assertThat(summary.calendarDays().get(1).level()).isEqualTo(1);
    }

    private TaskRepository.DailyTaskStats row(LocalDate date, long total, long completed) {
        return new TaskRepository.DailyTaskStats() {
            @Override
            public LocalDate getDate() {
                return date;
            }

            @Override
            public long getTotalCount() {
                return total;
            }

            @Override
            public long getCompletedCount() {
                return completed;
            }
        };
    }
}
