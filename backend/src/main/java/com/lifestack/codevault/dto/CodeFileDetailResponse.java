package com.lifestack.codevault.dto;

import com.lifestack.codevault.entity.CodeFileEntity;
import com.lifestack.codevault.entity.CodeNodeType;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CodeFileDetailResponse(
        UUID id,
        UUID parentId,
        String name,
        CodeNodeType type,
        String language,
        String content,
        int sizeBytes,
        String githubUrl,
        List<BreadcrumbItem> breadcrumbs,
        Instant createdAt,
        Instant updatedAt
) {
    public static CodeFileDetailResponse from(CodeFileEntity entity, List<BreadcrumbItem> breadcrumbs) {
        int size = entity.getContent() == null
                ? 0
                : entity.getContent().getBytes(StandardCharsets.UTF_8).length;
        return new CodeFileDetailResponse(
                entity.getId(),
                entity.getParentId(),
                entity.getName(),
                entity.getType(),
                entity.getLanguage(),
                entity.getContent(),
                size,
                entity.getGithubUrl(),
                breadcrumbs,
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
