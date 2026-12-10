package com.lifestack.job.dto;

import java.util.List;

public record JobApplicationListResponse(
        List<JobApplicationResponse> applications,
        long totalCount,
        long todayCount
) {
}
