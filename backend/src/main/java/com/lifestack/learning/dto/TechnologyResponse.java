package com.lifestack.learning.dto;

import com.lifestack.learning.entity.TechnologyEntity;
import com.lifestack.learning.entity.TechnologyLevel;
import com.lifestack.learning.entity.TechnologyTopicEntity;
import com.lifestack.learning.entity.TopicStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record TechnologyResponse(
        UUID id,
        String name,
        String category,
        TechnologyLevel level,
        int totalTopics,
        int completedTopics,
        int remainingTopics,
        double progressPercentage,
        List<TopicResponse> topics,
        Instant createdAt,
        Instant updatedAt
) {
    public static TechnologyResponse from(TechnologyEntity entity) {
        List<TechnologyTopicEntity> topics = entity.getTopics();
        int total = topics.size();
        int completed = (int) topics.stream().filter(t -> t.getStatus() == TopicStatus.COMPLETED).count();
        int remaining = total - completed;
        double progress = total == 0 ? 0.0 : Math.round((completed * 1000.0) / total) / 10.0;

        return new TechnologyResponse(
                entity.getId(),
                entity.getName(),
                entity.getCategory(),
                entity.getLevel(),
                total,
                completed,
                remaining,
                progress,
                topics.stream().map(TopicResponse::from).toList(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
