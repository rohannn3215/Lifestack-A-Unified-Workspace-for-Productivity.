package com.lifestack.learning.dto;

import java.util.List;

public record LearningOverviewResponse(
        int totalTechnologies,
        int totalTopics,
        int completedTopics,
        int remainingTopics,
        double overallProgressPercentage,
        List<TechnologyResponse> technologies
) {
    public static LearningOverviewResponse from(List<TechnologyResponse> items) {
        int totalTopics = items.stream().mapToInt(TechnologyResponse::totalTopics).sum();
        int completedTopics = items.stream().mapToInt(TechnologyResponse::completedTopics).sum();
        int remainingTopics = totalTopics - completedTopics;
        double overall = totalTopics == 0 ? 0.0 : Math.round((completedTopics * 1000.0) / totalTopics) / 10.0;
        return new LearningOverviewResponse(
                items.size(),
                totalTopics,
                completedTopics,
                remainingTopics,
                overall,
                items
        );
    }
}
