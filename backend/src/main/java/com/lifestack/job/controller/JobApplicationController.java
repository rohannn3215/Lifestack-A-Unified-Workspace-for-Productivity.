package com.lifestack.job.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.job.dto.CreateJobApplicationRequest;
import com.lifestack.job.dto.JobApplicationListResponse;
import com.lifestack.job.dto.JobApplicationResponse;
import com.lifestack.job.dto.UpdateJobApplicationRequest;
import com.lifestack.job.entity.JobPlatform;
import com.lifestack.job.service.JobApplicationService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/job-applications")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    public JobApplicationController(JobApplicationService jobApplicationService) {
        this.jobApplicationService = jobApplicationService;
    }

    @GetMapping
    public ApiResponse<JobApplicationListResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) JobPlatform platform,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate clientDate
    ) {
        return ApiResponse.ok(jobApplicationService.getApplications(date, startDate, endDate, platform, clientDate));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<JobApplicationResponse> create(@Valid @RequestBody CreateJobApplicationRequest request) {
        return ApiResponse.ok(jobApplicationService.create(request), "Job application saved");
    }

    @PutMapping("/{id}")
    public ApiResponse<JobApplicationResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateJobApplicationRequest request
    ) {
        return ApiResponse.ok(jobApplicationService.update(id, request), "Job application updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        jobApplicationService.delete(id);
        return ApiResponse.ok(null, "Job application deleted");
    }
}
