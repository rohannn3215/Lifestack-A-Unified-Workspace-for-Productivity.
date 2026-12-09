package com.lifestack.badge.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.badge.dto.BadgeProgressDto;
import com.lifestack.badge.dto.BadgesOverviewResponse;
import com.lifestack.badge.dto.EarnedBadgeDto;
import com.lifestack.badge.entity.BadgeType;
import com.lifestack.badge.entity.EarnedBadgeEntity;
import com.lifestack.badge.repository.EarnedBadgeRepository;
import com.lifestack.task.dto.TaskCelebrationDto;
import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.repository.TaskRepository;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BadgeService {

    private static final DateTimeFormatter SHORT_DATE = DateTimeFormatter.ofPattern("MMM d");
    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMMM yyyy");

    private final EarnedBadgeRepository earnedBadgeRepository;
    private final TaskRepository taskRepository;
    private final CurrentUserService currentUserService;

    public BadgeService(
            EarnedBadgeRepository earnedBadgeRepository,
            TaskRepository taskRepository,
            CurrentUserService currentUserService
    ) {
        this.earnedBadgeRepository = earnedBadgeRepository;
        this.taskRepository = taskRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public BadgesOverviewResponse getOverview(LocalDate clientDate) {
        UUID userId = currentUserService.getCurrentUserId();
        LocalDate effectiveDate = clientDate != null ? clientDate : LocalDate.now();

        // Ensure current week and any completed months up to effectiveDate are evaluated
        evaluateWeeklyBadge(userId, effectiveDate);
        YearMonth currentYm = YearMonth.from(effectiveDate);
        if (!effectiveDate.isBefore(currentYm.atEndOfMonth())) {
            evaluateMonthlyBadge(userId, currentYm, effectiveDate);
        }
        evaluateMonthlyBadge(userId, currentYm.minusMonths(1), effectiveDate);

        BadgeProgressDto weeklyProgress = buildWeeklyProgress(userId, effectiveDate);
        BadgeProgressDto monthlyProgress = buildMonthlyProgress(userId, effectiveDate);

        List<EarnedBadgeDto> badges = earnedBadgeRepository.findByUserIdOrderByEarnedAtDesc(userId)
                .stream()
                .map(EarnedBadgeDto::from)
                .toList();

        int goldCount = (int) badges.stream().filter(b -> b.badgeType() == BadgeType.WEEKLY_GOLD).count();
        int platinumCount = (int) badges.stream().filter(b -> b.badgeType() == BadgeType.MONTHLY_PLATINUM).count();

        return new BadgesOverviewResponse(goldCount, platinumCount, weeklyProgress, monthlyProgress, badges);
    }

    @Transactional
    public TaskCelebrationDto evaluateOnTaskCompletion(UUID userId, LocalDate taskDate, LocalDate today) {
        List<TaskEntity> dayTasks = taskRepository.findByUserIdAndTaskDateOrderByCreatedAtDesc(userId, taskDate);
        long dayPlanned = dayTasks.stream().filter(t -> t.getStatus() != TaskStatus.CANCELLED).count();
        long dayCompleted = dayTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        boolean dayCompletedNow = dayPlanned > 0 && dayCompleted >= dayPlanned;

        int streakDays = computeCurrentStreakDays(userId, today);

        List<EarnedBadgeDto> newlyEarned = new ArrayList<>();
        EarnedBadgeDto weekly = evaluateWeeklyBadge(userId, taskDate);
        if (weekly != null) {
            newlyEarned.add(weekly);
        }

        YearMonth taskYm = YearMonth.from(taskDate);
        if (!today.isBefore(taskYm.atEndOfMonth())) {
            EarnedBadgeDto monthly = evaluateMonthlyBadge(userId, taskYm, today);
            if (monthly != null) {
                newlyEarned.add(monthly);
            }
        }

        return new TaskCelebrationDto(dayCompletedNow, streakDays, newlyEarned);
    }

    private EarnedBadgeDto evaluateWeeklyBadge(UUID userId, LocalDate dateInWeek) {
        LocalDate weekStart = dateInWeek.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);
        String periodKey = weekStart.toString();

        List<TaskEntity> weekTasks =
                taskRepository.findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(userId, weekStart, weekEnd);
        long planned = weekTasks.stream().filter(t -> t.getStatus() != TaskStatus.CANCELLED).count();
        long completed = weekTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();

        if (planned > 0 && completed >= planned
                && !earnedBadgeRepository.existsByUserIdAndBadgeTypeAndPeriodKey(userId, BadgeType.WEEKLY_GOLD, periodKey)) {
            EarnedBadgeEntity badge = new EarnedBadgeEntity();
            badge.setUserId(userId);
            badge.setBadgeType(BadgeType.WEEKLY_GOLD);
            badge.setPeriodKey(periodKey);
            badge.setTitle("Weekly Golden Badge");
            badge.setSubtitle("Completed all " + planned + " tasks (" + weekStart.format(SHORT_DATE) + " - " + weekEnd.format(SHORT_DATE) + ")");
            return EarnedBadgeDto.from(earnedBadgeRepository.save(badge));
        }
        return null;
    }

    private EarnedBadgeDto evaluateMonthlyBadge(UUID userId, YearMonth ym, LocalDate effectiveToday) {
        LocalDate monthStart = ym.atDay(1);
        LocalDate monthEnd = ym.atEndOfMonth();
        if (effectiveToday.isBefore(monthEnd)) {
            return null;
        }
        String periodKey = ym.toString();

        List<TaskEntity> monthTasks =
                taskRepository.findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(userId, monthStart, monthEnd);
        long planned = monthTasks.stream().filter(t -> t.getStatus() != TaskStatus.CANCELLED).count();
        long completed = monthTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();

        if (planned > 0 && completed >= planned
                && !earnedBadgeRepository.existsByUserIdAndBadgeTypeAndPeriodKey(userId, BadgeType.MONTHLY_PLATINUM, periodKey)) {
            EarnedBadgeEntity badge = new EarnedBadgeEntity();
            badge.setUserId(userId);
            badge.setBadgeType(BadgeType.MONTHLY_PLATINUM);
            badge.setPeriodKey(periodKey);
            badge.setTitle("Monthly Platinum Badge");
            badge.setSubtitle("Completed all " + planned + " tasks for " + monthStart.format(MONTH_LABEL));
            return EarnedBadgeDto.from(earnedBadgeRepository.save(badge));
        }
        return null;
    }

    private BadgeProgressDto buildWeeklyProgress(UUID userId, LocalDate effectiveDate) {
        LocalDate weekStart = effectiveDate.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);
        String periodKey = weekStart.toString();

        List<TaskEntity> weekTasks =
                taskRepository.findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(userId, weekStart, weekEnd);
        long planned = weekTasks.stream().filter(t -> t.getStatus() != TaskStatus.CANCELLED).count();
        long completed = weekTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long remaining = Math.max(0, planned - completed);
        boolean earned = earnedBadgeRepository.existsByUserIdAndBadgeTypeAndPeriodKey(
                userId, BadgeType.WEEKLY_GOLD, periodKey
        );

        String label = weekStart.format(SHORT_DATE) + " - " + weekEnd.format(SHORT_DATE);
        return new BadgeProgressDto(periodKey, label, planned, completed, remaining, earned, !effectiveDate.isBefore(weekEnd));
    }

    private BadgeProgressDto buildMonthlyProgress(UUID userId, LocalDate effectiveDate) {
        YearMonth ym = YearMonth.from(effectiveDate);
        LocalDate monthStart = ym.atDay(1);
        LocalDate monthEnd = ym.atEndOfMonth();
        String periodKey = ym.toString();

        List<TaskEntity> monthTasks =
                taskRepository.findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(userId, monthStart, monthEnd);
        long planned = monthTasks.stream().filter(t -> t.getStatus() != TaskStatus.CANCELLED).count();
        long completed = monthTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long remaining = Math.max(0, planned - completed);
        boolean earned = earnedBadgeRepository.existsByUserIdAndBadgeTypeAndPeriodKey(
                userId, BadgeType.MONTHLY_PLATINUM, periodKey
        );

        String label = monthStart.format(MONTH_LABEL);
        return new BadgeProgressDto(periodKey, label, planned, completed, remaining, earned, !effectiveDate.isBefore(monthEnd));
    }

    private int computeCurrentStreakDays(UUID userId, LocalDate today) {
        List<TaskRepository.DailyTaskStats> rows = taskRepository.findDailyTaskStatsByDate(userId);
        Set<LocalDate> activeDates = new LinkedHashSet<>();
        for (TaskRepository.DailyTaskStats row : rows) {
            if (row.getDate() != null && row.getCompletedCount() > 0 && !row.getDate().isAfter(today)) {
                activeDates.add(row.getDate());
            }
        }
        int streak = 0;
        LocalDate cursor = activeDates.contains(today)
                ? today
                : (activeDates.contains(today.minusDays(1)) ? today.minusDays(1) : null);
        while (cursor != null && activeDates.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }
        return streak;
    }
}
