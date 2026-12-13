package com.lifestack.auth.dto;

import com.lifestack.auth.entity.UserRole;
import java.util.UUID;

public record AuthUserResponse(
        UUID id,
        String email,
        String displayName,
        UserRole role,
        String csrfToken
) {
    public static AuthUserResponse of(UUID id, String email, String displayName, UserRole role) {
        return new AuthUserResponse(id, email, displayName, role, null);
    }
}
