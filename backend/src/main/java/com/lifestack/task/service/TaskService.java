package com.lifestack.task.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.common.exception.BusinessRuleException;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.task.dto.CreateTaskRequest;
import com.lifestack.task.dto.RescheduleTaskRequest;
import com.lifestack.task.dto.TaskListResponse;
import com.lifestack.task.dto.TaskResponse;
import com.lifestack.task.dto.TaskSummaryDto;
import com.lifestack.task.dto.UpdateTaskRequest;
import com.lifestack.task.dto.UpdateTaskStatusRequest;
import com.lifestack.task.entity.TaskEntity;
import com.lifestack.task.entity.TaskPriority;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.repository.TaskRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final CurrentUserService currentUserService;

    public TaskService(TaskRepository taskRepository, CurrentUserService currentUserService) {
        this.taskRepository = taskRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public TaskResponse create(CreateTaskRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        TaskEntity entity = new TaskEntity();
        entity.setUserId(userId);
        entity.setTitle(request.title().trim());
        entity.setDescription(request.description());
        entity.setTaskDate(request.taskDate());
        entity.setPriority(request.priority() != null ? request.priority() : TaskPriority.MEDIUM);
        entity.setStatus(TaskStatus.PENDING);

        return TaskResponse.from(taskRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public TaskListResponse getTasks(
            LocalDate date,
            LocalDate startDate,
            LocalDate endDate,
            TaskStatus status,
            TaskPriority priority
    ) {
        UUID userId = currentUserService.getCurrentUserId();
        List<TaskEntity> entities = taskRepository.findFiltered(userId, date, startDate, endDate, status, priority);
        List<TaskResponse> responses = entities.stream().map(TaskResponse::from).toList();
        return new TaskListResponse(responses, TaskSummaryDto.from(entities));
    }

    @Transactional(readOnly = true)
    public TaskListResponse getToday(LocalDate clientDate) {
        LocalDate targetDate = clientDate != null ? clientDate : LocalDate.now();
        UUID userId = currentUserService.getCurrentUserId();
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
        entity.setTitle(request.title().trim());
        entity.setDescription(request.description());
        entity.setTaskDate(request.taskDate());
        entity.setPriority(request.priority());
        applyStatus(entity, request.status());
        return TaskResponse.from(taskRepository.save(entity));
    }

    @Transactional
    public TaskResponse updateStatus(UUID id, UpdateTaskStatusRequest request) {
        TaskEntity entity = findOwnedTask(id);
        applyStatus(entity, request.status());
        return TaskResponse.from(taskRepository.save(entity));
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
        taskRepository.delete(entity);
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
