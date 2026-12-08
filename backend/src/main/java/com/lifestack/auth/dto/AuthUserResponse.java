package com.lifestack.auth.dto;

import java.util.UUID;

public record AuthUserResponse(
        UUID id,
        String email,
        String csrfToken
) {
    public static AuthUserResponse of(UUID id, String email) {
        return new AuthUserResponse(id, email, null);
    }
}
