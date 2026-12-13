package com.lifestack.admin.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminActivityDto(
        UUID id,
        UUID userId,
        String userEmail,
        String userDisplayName,
        String actionType,
        String description,
        Instant createdAt
) {
}
