package com.lifestack.goal.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateMilestoneRequest(
        @NotBlank(message = "Milestone title is required")
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,

        @Min(value = 1, message = "Weight must be at least 1")
        @Max(value = 1000, message = "Weight must not exceed 1000")
        Integer weight
) {
}
