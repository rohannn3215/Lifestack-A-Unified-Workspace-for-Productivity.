package com.lifestack.task.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record RescheduleTaskRequest(
        @NotNull(message = "New task date is required")
        LocalDate taskDate
) {
}
