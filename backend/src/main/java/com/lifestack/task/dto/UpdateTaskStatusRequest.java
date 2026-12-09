package com.lifestack.task.dto;

import com.lifestack.task.entity.TaskStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record UpdateTaskStatusRequest(
        @NotNull(message = "Task status is required")
        TaskStatus status,
        LocalDate clientDate
) {
}
