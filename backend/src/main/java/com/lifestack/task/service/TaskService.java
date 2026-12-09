package com.lifestack.task.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.badge.service.BadgeService;
import com.lifestack.common.exception.BusinessRuleException;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.task.dto.CreateTaskRequest;
import com.lifestack.task.dto.RescheduleTaskRequest;
import com.lifestack.task.dto.TaskCelebrationDto;
import com.lifestack.task.dto.TaskListResponse;
import com.lifestack.task.dto.TaskResponse;
import com.lifestack.task.dto.TaskSummaryDto;
import com.lifestack.task.dto.UpdateTaskRequest;
import com.lifestack.task.dto.UpdateTaskStatusRequest;
import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskPriority;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.repository.TaskRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final CurrentUserService currentUserService;
    private final BadgeService badgeService;

    public TaskService(
            TaskRepository taskRepository,
            CurrentUserService currentUserService,
            BadgeService badgeService
    ) {
        this.taskRepository = taskRepository;
        this.currentUserService = currentUserService;
        this.badgeService = badgeService;
    }

    @Transactional
    public TaskResponse create(CreateTaskRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        boolean daily = Boolean.TRUE.equals(request.isDaily());

        TaskEntity entity = new TaskEntity();
        entity.setUserId(userId);
        entity.setTitle(request.title().trim());
        entity.setDescription(request.description());
        entity.setTaskDate(request.taskDate());
        entity.setPriority(request.priority() != null ? request.priority() : TaskPriority.MEDIUM);
        entity.setStatus(TaskStatus.PENDING);
        entity.setDaily(daily);
        if (daily) {
            entity.setRecurrenceGroupId(UUID.randomUUID());
        }

        return TaskResponse.from(taskRepository.save(entity));
    }

    @Transactional
    public TaskListResponse getTasks(
            LocalDate date,
            LocalDate startDate,
            LocalDate endDate,
            TaskStatus status,
            TaskPriority priority
    ) {
        UUID userId = currentUserService.getCurrentUserId();
        if (date != null) {
            ensureDailyTasksForDate(userId, date);
        } else if (startDate != null && endDate != null && !endDate.isBefore(startDate)) {
            LocalDate cursor = startDate;
            int guard = 0;
            while (!cursor.isAfter(endDate) && guard++ < 31) {
                ensureDailyTasksForDate(userId, cursor);
                cursor = cursor.plusDays(1);
            }
        } else if (endDate != null) {
            ensureDailyTasksForDate(userId, endDate);
        }

        Specification<TaskEntity> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("userId"), userId));
            if (date != null) {
                predicates.add(cb.equal(root.get("taskDate"), date));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("taskDate"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("taskDate"), endDate));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
        Sort sort = Sort.by(Sort.Order.desc("taskDate"), Sort.Order.desc("createdAt"));
        List<TaskEntity> entities = taskRepository.findAll(spec, sort);
        List<TaskResponse> responses = entities.stream().map(TaskResponse::from).toList();
        return new TaskListResponse(responses, TaskSummaryDto.from(entities));
    }

    @Transactional
    public TaskListResponse getToday(LocalDate clientDate) {
        LocalDate targetDate = clientDate != null ? clientDate : LocalDate.now();
        UUID userId = currentUserService.getCurrentUserId();
        ensureDailyTasksForDate(userId, targetDate);
        List<TaskEntity> entities = taskRepository.findByUserIdAndTaskDateOrderByCreatedAtDesc(userId, targetDate);
        List<TaskResponse> responses = entities.stream().map(TaskResponse::from).toList();
        return new TaskListResponse(responses, TaskSummaryDto.from(entities));
    }

    @Transactional(readOnly = true)
    public TaskResponse getById(UUID id) {
        return TaskResponse.from(findOwnedTask(id));
    }

    @Transactional
    public TaskResponse update(UUID id, UpdateTaskRequest request) {
        TaskEntity entity = findOwnedTask(id);
        boolean wasDaily = entity.isDaily();
        boolean nextDaily = request.isDaily() != null ? request.isDaily() : wasDaily;

        entity.setTitle(request.title().trim());
        entity.setDescription(request.description());
        entity.setTaskDate(request.taskDate());
        entity.setPriority(request.priority());
        applyStatus(entity, request.status());

        if (nextDaily) {
            if (entity.getRecurrenceGroupId() == null) {
                entity.setRecurrenceGroupId(UUID.randomUUID());
            }
            entity.setDaily(true);
            syncFuturePendingOccurrences(entity);
        } else {
            if (wasDaily && entity.getRecurrenceGroupId() != null) {
                stopRecurrenceSeries(entity.getUserId(), entity.getRecurrenceGroupId(), entity.getTaskDate(), entity.getId());
            }
            entity.setDaily(false);
        }

        return TaskResponse.from(taskRepository.save(entity));
    }

    @Transactional
    public TaskResponse updateStatus(UUID id, UpdateTaskStatusRequest request) {
        TaskEntity entity = findOwnedTask(id);
        boolean becomingCompleted = request.status() == TaskStatus.COMPLETED && entity.getStatus() != TaskStatus.COMPLETED;
        applyStatus(entity, request.status());
        TaskEntity saved = taskRepository.save(entity);

        TaskCelebrationDto celebration = null;
        if (becomingCompleted) {
            LocalDate effectiveToday = request.clientDate() != null ? request.clientDate() : LocalDate.now();
            celebration = badgeService.evaluateOnTaskCompletion(saved.getUserId(), saved.getTaskDate(), effectiveToday);
        }
        return TaskResponse.from(saved, celebration);
    }

    @Transactional
    public TaskResponse reschedule(UUID id, RescheduleTaskRequest request) {
        TaskEntity entity = findOwnedTask(id);
        if (entity.getStatus() != TaskStatus.PENDING) {
            throw new BusinessRuleException("Only pending tasks can be rescheduled");
        }
        entity.setTaskDate(request.taskDate());
        return TaskResponse.from(taskRepository.save(entity));
    }

    @Transactional
    public void delete(UUID id) {
        TaskEntity entity = findOwnedTask(id);
        if (entity.isDaily() && entity.getRecurrenceGroupId() != null) {
            stopRecurrenceSeries(entity.getUserId(), entity.getRecurrenceGroupId(), entity.getTaskDate(), entity.getId());
        }
        taskRepository.delete(entity);
    }

    private void ensureDailyTasksForDate(UUID userId, LocalDate targetDate) {
        List<TaskEntity> seriesRows =
                taskRepository.findByUserIdAndIsDailyTrueAndRecurrenceGroupIdIsNotNullOrderByTaskDateAscCreatedAtAsc(userId);
        if (seriesRows.isEmpty()) {
            return;
        }

        Map<UUID, LocalDate> anchorDates = new LinkedHashMap<>();
        Map<UUID, TaskEntity> latestTemplateByGroup = new LinkedHashMap<>();
        for (TaskEntity row : seriesRows) {
            UUID groupId = row.getRecurrenceGroupId();
            anchorDates.putIfAbsent(groupId, row.getTaskDate());
            latestTemplateByGroup.put(groupId, row);
        }

        List<TaskEntity> toCreate = new ArrayList<>();
        for (Map.Entry<UUID, TaskEntity> entry : latestTemplateByGroup.entrySet()) {
            UUID groupId = entry.getKey();
            LocalDate anchorDate = anchorDates.get(groupId);
            if (targetDate.isBefore(anchorDate)) {
                continue;
            }
            if (!taskRepository.existsByRecurrenceGroupIdAndTaskDate(groupId, targetDate)) {
                TaskEntity template = entry.getValue();
                TaskEntity copy = new TaskEntity();
                copy.setUserId(userId);
                copy.setTitle(template.getTitle());
                copy.setDescription(template.getDescription());
                copy.setTaskDate(targetDate);
                copy.setPriority(template.getPriority());
                copy.setStatus(TaskStatus.PENDING);
                copy.setDaily(true);
                copy.setRecurrenceGroupId(groupId);
                toCreate.add(copy);
            }
        }
        if (!toCreate.isEmpty()) {
            taskRepository.saveAll(toCreate);
        }
    }

    private void syncFuturePendingOccurrences(TaskEntity edited) {
        UUID groupId = edited.getRecurrenceGroupId();
        if (groupId == null) return;
        List<TaskEntity> siblings = taskRepository.findByUserIdAndRecurrenceGroupId(edited.getUserId(), groupId);
        List<TaskEntity> modified = new ArrayList<>();
        for (TaskEntity sibling : siblings) {
            if (!sibling.getId().equals(edited.getId())
                    && sibling.getTaskDate().isAfter(edited.getTaskDate())
                    && sibling.getStatus() == TaskStatus.PENDING) {
                sibling.setTitle(edited.getTitle());
                sibling.setDescription(edited.getDescription());
                sibling.setPriority(edited.getPriority());
                sibling.setDaily(true);
                modified.add(sibling);
            }
        }
        if (!modified.isEmpty()) {
            taskRepository.saveAll(modified);
        }
    }

    private void stopRecurrenceSeries(UUID userId, UUID groupId, LocalDate afterDate, UUID excludeId) {
        List<TaskEntity> siblings = taskRepository.findByUserIdAndRecurrenceGroupId(userId, groupId);
        List<TaskEntity> toUpdate = new ArrayList<>();
        List<TaskEntity> toDelete = new ArrayList<>();
        for (TaskEntity sibling : siblings) {
            if (sibling.getId().equals(excludeId)) continue;
            if (sibling.getTaskDate().isAfter(afterDate) && sibling.getStatus() == TaskStatus.PENDING) {
                toDelete.add(sibling);
            } else if (sibling.isDaily()) {
                sibling.setDaily(false);
                toUpdate.add(sibling);
            }
        }
        if (!toUpdate.isEmpty()) {
            taskRepository.saveAll(toUpdate);
        }
        if (!toDelete.isEmpty()) {
            taskRepository.deleteAll(toDelete);
        }
    }

    private TaskEntity findOwnedTask(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        return taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    private void applyStatus(TaskEntity entity, TaskStatus newStatus) {
        if (newStatus == TaskStatus.COMPLETED && entity.getStatus() != TaskStatus.COMPLETED) {
            entity.setCompletedAt(Instant.now());
        } else if (newStatus != TaskStatus.COMPLETED) {
            entity.setCompletedAt(null);
        }
        entity.setStatus(newStatus);
    }
}
