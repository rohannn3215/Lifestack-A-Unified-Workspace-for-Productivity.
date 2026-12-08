package com.lifestack.codevault.dto;

import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateCodeFileRequest(
        @Size(max = 255, message = "Name must not exceed 255 characters")
        String name,

        UUID parentId,
        boolean moveParent,

        @Size(max = 60, message = "Language must not exceed 60 characters")
        String language,

        String content,

        @Size(max = 500, message = "GitHub URL must not exceed 500 characters")
        String githubUrl
) {
}
