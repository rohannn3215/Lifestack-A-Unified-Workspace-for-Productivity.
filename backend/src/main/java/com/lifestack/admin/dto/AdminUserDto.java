package com.lifestack.admin.dto;

import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserRole;
import java.time.Instant;
import java.util.UUID;

public record AdminUserDto(
        UUID id,
        String email,
        String displayName,
        UserRole role,
        AuthProvider authProvider,
        int loginCount,
        Instant lastLoginAt,
        Instant createdAt,
        long taskCount,
        long completedTaskCount,
        long jobApplicationCount,
        long goalCount,
        long technologyCount,
        long codeFileCount
) {
}
