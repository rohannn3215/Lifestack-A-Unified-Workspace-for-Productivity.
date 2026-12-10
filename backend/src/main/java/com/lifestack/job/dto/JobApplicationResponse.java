package com.lifestack.job.dto;

import com.lifestack.job.entity.JobApplicationEntity;
import com.lifestack.job.entity.JobPlatform;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record JobApplicationResponse(
        UUID id,
        String companyName,
        JobPlatform appliedOn,
        LocalDate appliedDate,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static JobApplicationResponse from(JobApplicationEntity entity) {
        return new JobApplicationResponse(
                entity.getId(),
                entity.getCompanyName(),
                entity.getAppliedOn(),
                entity.getAppliedDate(),
                entity.getNotes(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
