package com.lifestack.job.service;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.job.dto.CreateJobApplicationRequest;
import com.lifestack.job.dto.JobApplicationListResponse;
import com.lifestack.job.dto.JobApplicationResponse;
import com.lifestack.job.dto.UpdateJobApplicationRequest;
import com.lifestack.job.entity.JobApplicationEntity;
import com.lifestack.job.entity.JobPlatform;
import com.lifestack.job.repository.JobApplicationRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final CurrentUserService currentUserService;

    public JobApplicationService(
            JobApplicationRepository jobApplicationRepository,
            CurrentUserService currentUserService
    ) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public JobApplicationListResponse getApplications(
            LocalDate date,
            LocalDate startDate,
            LocalDate endDate,
            JobPlatform platform,
            LocalDate clientDate
    ) {
        UUID userId = currentUserService.getCurrentUserId();
        LocalDate effectiveToday = clientDate != null ? clientDate : LocalDate.now();

        Specification<JobApplicationEntity> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("userId"), userId));
            if (date != null) {
                predicates.add(cb.equal(root.get("appliedDate"), date));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("appliedDate"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("appliedDate"), endDate));
            }
            if (platform != null) {
                predicates.add(cb.equal(root.get("appliedOn"), platform));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };

        Sort sort = Sort.by(Sort.Order.desc("appliedDate"), Sort.Order.desc("createdAt"));
        List<JobApplicationResponse> applications = jobApplicationRepository.findAll(spec, sort)
                .stream()
                .map(JobApplicationResponse::from)
                .toList();

        long totalCount = jobApplicationRepository.countByUserId(userId);
        long todayCount = jobApplicationRepository.countByUserIdAndAppliedDate(userId, effectiveToday);
        return new JobApplicationListResponse(applications, totalCount, todayCount);
    }

    @Transactional
    public JobApplicationResponse create(CreateJobApplicationRequest request) {
        UUID userId = currentUserService.getCurrentUserId();
        JobApplicationEntity entity = new JobApplicationEntity();
        entity.setUserId(userId);
        applyFields(entity, request.companyName(), request.appliedOn(), request.appliedDate(), request.notes());
        return JobApplicationResponse.from(jobApplicationRepository.save(entity));
    }

    @Transactional
    public JobApplicationResponse update(UUID id, UpdateJobApplicationRequest request) {
        JobApplicationEntity entity = findOwned(id);
        applyFields(entity, request.companyName(), request.appliedOn(), request.appliedDate(), request.notes());
        return JobApplicationResponse.from(jobApplicationRepository.save(entity));
    }

    @Transactional
    public void delete(UUID id) {
        JobApplicationEntity entity = findOwned(id);
        jobApplicationRepository.delete(entity);
    }

    private JobApplicationEntity findOwned(UUID id) {
        UUID userId = currentUserService.getCurrentUserId();
        return jobApplicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found"));
    }

    private void applyFields(
            JobApplicationEntity entity,
            String companyName,
            JobPlatform appliedOn,
            LocalDate appliedDate,
            String notes
    ) {
        entity.setCompanyName(companyName.trim());
        entity.setAppliedOn(appliedOn);
        entity.setAppliedDate(appliedDate);
        entity.setNotes(notes != null && !notes.trim().isEmpty() ? notes.trim() : null);
    }
}
