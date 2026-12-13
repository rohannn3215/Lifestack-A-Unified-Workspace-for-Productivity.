package com.lifestack.auth.dto;

import com.lifestack.auth.entity.UserRole;
import java.time.Instant;
import java.util.UUID;

public record AuthUserResponse(
        UUID id,
        String email,
        String displayName,
        UserRole role,
        String csrfToken,
        String accessToken,
        Instant expiresAt
) {
    public static AuthUserResponse of(
            UUID id,
            String email,
            String displayName,
            UserRole role,
            String accessToken,
            Instant expiresAt
    ) {
        return new AuthUserResponse(id, email, displayName, role, null, accessToken, expiresAt);
    }
}
