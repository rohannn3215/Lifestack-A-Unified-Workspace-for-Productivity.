package com.lifestack.badge.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.badge.entity.BadgeType;
import com.lifestack.badge.entity.EarnedBadgeEntity;
import com.lifestack.badge.repository.EarnedBadgeRepository;
import com.lifestack.task.dto.TaskCelebrationDto;
import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.repository.TaskRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class BadgeServiceTest {

    @Mock
    private EarnedBadgeRepository earnedBadgeRepository;
    @Mock
    private TaskRepository taskRepository;
    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private BadgeService badgeService;

    @Test
    void awardsWeeklyGoldenAndMonthEndPlatinumWhenAllTasksCompleted() {
        UUID userId = UUID.randomUUID();
        LocalDate monthEnd = LocalDate.of(2026, 12, 31);

        TaskEntity completedTask = new TaskEntity();
        completedTask.setUserId(userId);
        completedTask.setTaskDate(monthEnd);
        completedTask.setStatus(TaskStatus.COMPLETED);

        when(taskRepository.findByUserIdAndTaskDateOrderByCreatedAtDesc(userId, monthEnd))
                .thenReturn(List.of(completedTask));
        when(taskRepository.findDailyTaskStatsByDate(userId)).thenReturn(List.of());
        when(taskRepository.findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(any(), any(), any()))
                .thenReturn(List.of(completedTask));
        when(earnedBadgeRepository.existsByUserIdAndBadgeTypeAndPeriodKey(any(), any(), any())).thenReturn(false);
        when(earnedBadgeRepository.save(any(EarnedBadgeEntity.class))).thenAnswer(inv -> {
            EarnedBadgeEntity e = inv.getArgument(0);
            return e;
        });

        TaskCelebrationDto result = badgeService.evaluateOnTaskCompletion(userId, monthEnd, monthEnd);

        assertThat(result.dayCompleted()).isTrue();
        assertThat(result.newlyEarnedBadges())
                .extracting(b -> b.badgeType())
                .containsExactlyInAnyOrder(BadgeType.WEEKLY_GOLD, BadgeType.MONTHLY_PLATINUM);
    }
}
