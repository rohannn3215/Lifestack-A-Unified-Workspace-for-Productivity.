package com.lifestack.learning.dto;

import com.lifestack.learning.entity.TechnologyLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateTechnologyRequest(
        @NotBlank(message = "Technology name is required")
        @Size(max = 120, message = "Name must not exceed 120 characters")
        String name,

        @NotBlank(message = "Category is required")
        @Size(max = 100, message = "Category must not exceed 100 characters")
        String category,

        @NotNull(message = "Level is required")
        TechnologyLevel level
) {
}
