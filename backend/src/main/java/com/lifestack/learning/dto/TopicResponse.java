package com.lifestack.learning.dto;

import com.lifestack.learning.entity.TechnologyTopicEntity;
import com.lifestack.learning.entity.TopicStatus;
import java.time.Instant;
import java.util.UUID;

public record TopicResponse(
        UUID id,
        UUID technologyId,
        String title,
        TopicStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static TopicResponse from(TechnologyTopicEntity topic) {
        return new TopicResponse(
                topic.getId(),
                topic.getTechnology().getId(),
                topic.getTitle(),
                topic.getStatus(),
                topic.getCreatedAt(),
                topic.getUpdatedAt()
        );
    }
}
