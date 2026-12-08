package com.lifestack.codevault.dto;

import com.lifestack.codevault.entity.CodeFileEntity;
import com.lifestack.codevault.entity.CodeNodeType;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;

public record CodeFileSummaryResponse(
        UUID id,
        UUID parentId,
        String name,
        CodeNodeType type,
        String language,
        int sizeBytes,
        String githubUrl,
        Instant createdAt,
        Instant updatedAt
) {
    public static CodeFileSummaryResponse from(CodeFileEntity entity) {
        int size = entity.getContent() == null
                ? 0
                : entity.getContent().getBytes(StandardCharsets.UTF_8).length;
        return new CodeFileSummaryResponse(
                entity.getId(),
                entity.getParentId(),
                entity.getName(),
                entity.getType(),
                entity.getLanguage(),
                size,
                entity.getGithubUrl(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
