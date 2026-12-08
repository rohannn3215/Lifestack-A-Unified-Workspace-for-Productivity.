package com.lifestack.goal.dto;

import com.lifestack.goal.entity.GoalStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateGoalRequest(
        @NotBlank(message = "Goal title is required")
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,

        String description,
        LocalDate targetDate,

        @NotNull(message = "Goal status is required")
        GoalStatus status
) {
}
