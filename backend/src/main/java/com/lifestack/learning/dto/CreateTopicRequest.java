package com.lifestack.learning.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTopicRequest(
        @NotBlank(message = "Topic title is required")
        @Size(max = 200, message = "Title must not exceed 200 characters")
        String title
) {
}
