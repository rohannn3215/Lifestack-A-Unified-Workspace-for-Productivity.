package com.lifestack.auth.dto;

import java.util.UUID;

public record AuthUserResponse(
        UUID id,
        String email,
        String displayName,
        String csrfToken
) {
    public static AuthUserResponse of(UUID id, String email, String displayName) {
        return new AuthUserResponse(id, email, displayName, null);
    }
}
