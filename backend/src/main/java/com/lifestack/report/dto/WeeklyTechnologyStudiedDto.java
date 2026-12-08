package com.lifestack.report.dto;

import java.util.UUID;

public record WeeklyTechnologyStudiedDto(
        UUID id,
        String name,
        String category,
        long completedTopicsInWeek,
        double progressPercentage
) {
}
