package com.lifestack.report.dto;

import java.time.Instant;
import java.util.UUID;

public record WeeklyTopicCompletedDto(
        UUID id,
        UUID technologyId,
        String technologyName,
        String title,
        Instant completedAt
) {
}
