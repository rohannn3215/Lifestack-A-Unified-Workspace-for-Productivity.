package com.lifestack.report.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.goal.dto.GoalResponse;
import com.lifestack.goal.entity.GoalEntity;
import com.lifestack.goal.entity.GoalStatus;
import com.lifestack.goal.entity.MilestoneEntity;
import com.lifestack.goal.repository.GoalRepository;
import com.lifestack.learning.dto.TechnologyResponse;
import com.lifestack.learning.entity.TechnologyEntity;
import com.lifestack.learning.entity.TechnologyTopicEntity;
import com.lifestack.learning.entity.TopicStatus;
import com.lifestack.learning.repository.TechnologyRepository;
import com.lifestack.report.dto.DailyProductivityDto;
import com.lifestack.report.dto.WeeklyGoalProgressDto;
import com.lifestack.report.dto.WeeklyReportResponse;
import com.lifestack.report.dto.WeeklyTechnologyStudiedDto;
import com.lifestack.report.dto.WeeklyTopicCompletedDto;
import com.lifestack.task.dto.TaskSummaryDto;
import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.repository.TaskRepository;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.TextStyle;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WeeklyReportService {

    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final TechnologyRepository technologyRepository;
    private final CurrentUserService currentUserService;

    public WeeklyReportService(
            TaskRepository taskRepository,
            GoalRepository goalRepository,
            TechnologyRepository technologyRepository,
            CurrentUserService currentUserService
    ) {
        this.taskRepository = taskRepository;
        this.goalRepository = goalRepository;
        this.technologyRepository = technologyRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public WeeklyReportResponse getWeeklyReport(LocalDate requestedWeekStart) {
        UUID userId = currentUserService.getCurrentUserId();
        LocalDate baseDate = requestedWeekStart != null ? requestedWeekStart : LocalDate.now();
        LocalDate weekStart = baseDate.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);

        Instant rangeStart = weekStart.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant rangeEnd = weekEnd.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        List<TaskEntity> weekTasks = taskRepository
                .findByUserIdAndTaskDateBetweenOrderByTaskDateAscCreatedAtDesc(userId, weekStart, weekEnd);
        TaskSummaryDto taskSummary = TaskSummaryDto.from(weekTasks);

        Map<LocalDate, List<TaskEntity>> tasksByDate = weekTasks.stream()
                .collect(Collectors.groupingBy(TaskEntity::getTaskDate));

        List<DailyProductivityDto> dailyBreakdown = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            List<TaskEntity> dayTasks = tasksByDate.getOrDefault(day, List.of());
            TaskSummaryDto daySummary = TaskSummaryDto.from(dayTasks);
            String label = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            dailyBreakdown.add(new DailyProductivityDto(
                    day,
                    label,
                    daySummary.plannedTasks(),
                    daySummary.completedTasks(),
                    daySummary.pendingTasks(),
                    daySummary.completionPercentage()
            ));
        }

        List<GoalEntity> allGoals = goalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<WeeklyGoalProgressDto> goalsProgressed = allGoals.stream()
                .filter(goal -> isGoalProgressedInWeek(goal, rangeStart, rangeEnd))
                .map(goal -> {
                    GoalResponse dto = GoalResponse.from(goal);
                    return new WeeklyGoalProgressDto(
                            dto.id(),
                            dto.title(),
                            dto.status(),
                            dto.targetDate(),
                            dto.progressPercentage(),
                            dto.completedMilestones(),
                            dto.totalMilestones()
                    );
                })
                .toList();

        List<TechnologyEntity> allTechnologies = technologyRepository.findByUserIdOrderByNameAsc(userId);
        List<WeeklyTopicCompletedDto> completedTopics = new ArrayList<>();
        List<WeeklyTechnologyStudiedDto> technologiesStudied = new ArrayList<>();

        for (TechnologyEntity tech : allTechnologies) {
            List<TechnologyTopicEntity> weekCompleted = tech.getTopics().stream()
                    .filter(topic -> topic.getStatus() == TopicStatus.COMPLETED
                            && isWithin(topic.getUpdatedAt(), rangeStart, rangeEnd))
                    .toList();

            boolean anyActivityInWeek = isWithin(tech.getUpdatedAt(), rangeStart, rangeEnd)
                    || tech.getTopics().stream().anyMatch(t -> isWithin(t.getUpdatedAt(), rangeStart, rangeEnd));

            if (anyActivityInWeek || !weekCompleted.isEmpty()) {
                TechnologyResponse techDto = TechnologyResponse.from(tech);
                technologiesStudied.add(new WeeklyTechnologyStudiedDto(
                        techDto.id(),
                        techDto.name(),
                        techDto.category(),
                        weekCompleted.size(),
                        techDto.progressPercentage()
                ));
            }

            for (TechnologyTopicEntity topic : weekCompleted) {
                completedTopics.add(new WeeklyTopicCompletedDto(
                        topic.getId(),
                        tech.getId(),
                        tech.getName(),
                        topic.getTitle(),
                        topic.getUpdatedAt()
                ));
            }
        }

        List<String> achievements = buildAchievements(
                taskSummary,
                dailyBreakdown,
                allGoals,
                rangeStart,
                rangeEnd,
                completedTopics
        );

        return new WeeklyReportResponse(
                weekStart,
                weekEnd,
                taskSummary.plannedTasks(),
                taskSummary.completedTasks(),
                taskSummary.pendingTasks(),
                taskSummary.cancelledTasks(),
                taskSummary.completionPercentage(),
                dailyBreakdown,
                goalsProgressed,
                technologiesStudied,
                completedTopics,
                achievements
        );
    }

    private boolean isGoalProgressedInWeek(GoalEntity goal, Instant start, Instant end) {
        boolean goalTouched = isWithin(goal.getUpdatedAt(), start, end);
        boolean milestoneCompleted = goal.getMilestones().stream()
                .anyMatch(m -> m.isCompleted() && isWithin(m.getUpdatedAt(), start, end));
        return goalTouched || milestoneCompleted;
    }

    private boolean isWithin(Instant instant, Instant start, Instant end) {
        return instant != null && !instant.isBefore(start) && instant.isBefore(end);
    }

    private List<String> buildAchievements(
            TaskSummaryDto taskSummary,
            List<DailyProductivityDto> dailyBreakdown,
            List<GoalEntity> goals,
            Instant rangeStart,
            Instant rangeEnd,
            List<WeeklyTopicCompletedDto> completedTopics
    ) {
        List<String> items = new ArrayList<>();

        if (taskSummary.completedTasks() > 0) {
            items.add("Completed " + taskSummary.completedTasks() + " of "
                    + taskSummary.plannedTasks() + " planned tasks ("
                    + taskSummary.completionPercentage() + "%).");
        }

        long perfectDays = dailyBreakdown.stream()
                .filter(d -> d.plannedTasks() > 0 && d.completedTasks() == d.plannedTasks())
                .count();
        if (perfectDays > 0) {
            items.add("Achieved 100% task completion on " + perfectDays
                    + (perfectDays == 1 ? " day." : " days."));
        }

        long milestonesCompleted = goals.stream()
                .flatMap(g -> g.getMilestones().stream())
                .filter(m -> m.isCompleted() && isWithin(m.getUpdatedAt(), rangeStart, rangeEnd))
                .count();
        if (milestonesCompleted > 0) {
            items.add("Finished " + milestonesCompleted + " goal "
                    + (milestonesCompleted == 1 ? "milestone." : "milestones."));
        }

        long goalsCompleted = goals.stream()
                .filter(g -> g.getStatus() == GoalStatus.COMPLETED && isWithin(g.getUpdatedAt(), rangeStart, rangeEnd))
                .count();
        if (goalsCompleted > 0) {
            items.add("Reached completion on " + goalsCompleted
                    + (goalsCompleted == 1 ? " long-term goal." : " long-term goals."));
        }

        if (!completedTopics.isEmpty()) {
            items.add("Completed " + completedTopics.size() + " learning "
                    + (completedTopics.size() == 1 ? "topic." : "topics."));
        }

        return items;
    }
}
