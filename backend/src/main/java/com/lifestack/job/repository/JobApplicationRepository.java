package com.lifestack.job.repository;

import com.lifestack.job.entity.JobApplicationEntity;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobApplicationRepository
        extends JpaRepository<JobApplicationEntity, UUID>, JpaSpecificationExecutor<JobApplicationEntity> {

    Optional<JobApplicationEntity> findByIdAndUserId(UUID id, UUID userId);

    long countByUserId(UUID userId);

    long countByUserIdAndAppliedDate(UUID userId, LocalDate appliedDate);
}
