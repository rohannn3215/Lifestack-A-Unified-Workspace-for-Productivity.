package com.lifestack.task.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.task.dto.CreateTaskRequest;
import com.lifestack.task.dto.RescheduleTaskRequest;
import com.lifestack.task.dto.TaskListResponse;
import com.lifestack.task.dto.TaskResponse;
import com.lifestack.task.dto.UpdateTaskRequest;
import com.lifestack.task.dto.UpdateTaskStatusRequest;
import com.lifestack.task.entity.TaskPriority;
import com.lifestack.task.entity.TaskStatus;
import com.lifestack.task.service.TaskService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TaskResponse> create(@Valid @RequestBody CreateTaskRequest request) {
        return ApiResponse.ok(taskService.create(request), "Task created");
    }

    @GetMapping
    public ApiResponse<TaskListResponse> getTasks(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority
    ) {
        return ApiResponse.ok(taskService.getTasks(date, startDate, endDate, status, priority));
    }

    @GetMapping("/today")
    public ApiResponse<TaskListResponse> getToday(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok(taskService.getToday(date));
    }

    @GetMapping("/{id}")
    public ApiResponse<TaskResponse> getById(@PathVariable UUID id) {
        return ApiResponse.ok(taskService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<TaskResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTaskRequest request
    ) {
        return ApiResponse.ok(taskService.update(id, request), "Task updated");
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<TaskResponse> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTaskStatusRequest request
    ) {
        return ApiResponse.ok(taskService.updateStatus(id, request), "Task status updated");
    }

    @PatchMapping("/{id}/reschedule")
    public ApiResponse<TaskResponse> reschedule(
            @PathVariable UUID id,
            @Valid @RequestBody RescheduleTaskRequest request
    ) {
        return ApiResponse.ok(taskService.reschedule(id, request), "Task rescheduled");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        taskService.delete(id);
        return ApiResponse.ok(null, "Task deleted");
    }
}
