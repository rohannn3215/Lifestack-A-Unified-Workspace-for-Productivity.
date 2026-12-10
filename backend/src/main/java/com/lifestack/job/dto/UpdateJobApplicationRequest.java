package com.lifestack.job.dto;

import com.lifestack.job.entity.JobPlatform;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateJobApplicationRequest(
        @NotBlank(message = "Company name is required")
        @Size(max = 255, message = "Company name must not exceed 255 characters")
        String companyName,

        @NotNull(message = "Applied on platform is required")
        JobPlatform appliedOn,

        @NotNull(message = "Applied date is required")
        LocalDate appliedDate,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {
}
