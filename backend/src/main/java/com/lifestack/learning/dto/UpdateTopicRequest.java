package com.lifestack.learning.dto;

import com.lifestack.learning.entity.TopicStatus;
import jakarta.validation.constraints.Size;

public record UpdateTopicRequest(
        @Size(max = 200, message = "Title must not exceed 200 characters")
        String title,
        TopicStatus status
) {
}
