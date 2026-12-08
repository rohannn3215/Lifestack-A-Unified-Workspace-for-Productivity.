package com.lifestack.codevault.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateCodeFileRequest(
        @NotBlank(message = "File name is required")
        @Size(max = 255, message = "File name must not exceed 255 characters")
        String name,

        UUID parentId,

        @NotBlank(message = "Language is required")
        @Size(max = 60, message = "Language must not exceed 60 characters")
        String language,

        String content,

        @Size(max = 500, message = "GitHub URL must not exceed 500 characters")
        String githubUrl
) {
}
