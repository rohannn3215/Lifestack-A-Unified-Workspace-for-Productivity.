package com.lifestack.job.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.common.exception.ResourceNotFoundException;
import com.lifestack.job.dto.CreateJobApplicationRequest;
import com.lifestack.job.dto.JobApplicationListResponse;
import com.lifestack.job.dto.JobApplicationResponse;
import com.lifestack.job.dto.UpdateJobApplicationRequest;
import com.lifestack.job.entity.JobApplicationEntity;
import com.lifestack.job.entity.JobPlatform;
import com.lifestack.job.repository.JobApplicationRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository jobApplicationRepository;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private JobApplicationService jobApplicationService;

    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        when(currentUserService.getCurrentUserId()).thenReturn(userId);
    }

    @Test
    void createTrimsCompanyNameAndSavesEntity() {
        when(jobApplicationRepository.save(any(JobApplicationEntity.class))).thenAnswer(inv -> {
            JobApplicationEntity saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        LocalDate today = LocalDate.of(2026, 12, 10);
        JobApplicationResponse response = jobApplicationService.create(
                new CreateJobApplicationRequest("  Google  ", JobPlatform.LINKEDIN, today, "  Applied via referral ")
        );

        assertThat(response.companyName()).isEqualTo("Google");
        assertThat(response.appliedOn()).isEqualTo(JobPlatform.LINKEDIN);
        assertThat(response.appliedDate()).isEqualTo(today);
        assertThat(response.notes()).isEqualTo("Applied via referral");
    }

    @Test
    void getApplicationsReturnsCountsAndEntries() {
        JobApplicationEntity entity = new JobApplicationEntity();
        entity.setId(UUID.randomUUID());
        entity.setUserId(userId);
        entity.setCompanyName("Stripe");
        entity.setAppliedOn(JobPlatform.COMPANY_CAREER);
        entity.setAppliedDate(LocalDate.of(2026, 12, 10));

        when(jobApplicationRepository.findAll(any(Specification.class), any(Sort.class))).thenReturn(List.of(entity));
        when(jobApplicationRepository.countByUserId(userId)).thenReturn(8L);
        when(jobApplicationRepository.countByUserIdAndAppliedDate(userId, LocalDate.of(2026, 12, 10))).thenReturn(3L);

        JobApplicationListResponse result = jobApplicationService.getApplications(
                LocalDate.of(2026, 12, 10), null, null, null, LocalDate.of(2026, 12, 10)
        );

        assertThat(result.applications()).hasSize(1);
        assertThat(result.applications().get(0).companyName()).isEqualTo("Stripe");
        assertThat(result.totalCount()).isEqualTo(8L);
        assertThat(result.todayCount()).isEqualTo(3L);
    }

    @Test
    void updateThrowsNotFoundWhenNotOwned() {
        UUID missingId = UUID.randomUUID();
        when(jobApplicationRepository.findByIdAndUserId(missingId, userId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobApplicationService.update(
                missingId,
                new UpdateJobApplicationRequest("Atlassian", JobPlatform.INDEED, LocalDate.of(2026, 12, 10), null)
        )).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteRemovesOwnedEntity() {
        UUID appId = UUID.randomUUID();
        JobApplicationEntity entity = new JobApplicationEntity();
        entity.setId(appId);
        entity.setUserId(userId);
        when(jobApplicationRepository.findByIdAndUserId(appId, userId)).thenReturn(Optional.of(entity));

        jobApplicationService.delete(appId);

        verify(jobApplicationRepository).delete(entity);
    }
}
