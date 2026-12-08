package com.lifestack.dashboard.controller;

import com.lifestack.common.ApiResponse;
import com.lifestack.dashboard.dto.DashboardOverviewResponse;
import com.lifestack.dashboard.service.DashboardService;
import com.lifestack.report.dto.WeeklyReportResponse;
import com.lifestack.task.dto.TaskListResponse;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/overview")
    public ApiResponse<DashboardOverviewResponse> overview(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok(dashboardService.getOverview(date));
    }

    @GetMapping("/today")
    public ApiResponse<TaskListResponse> today(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok(dashboardService.getToday(date));
    }

    @GetMapping("/weekly")
    public ApiResponse<WeeklyReportResponse> weekly(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok(dashboardService.getWeekly(date));
    }
}
