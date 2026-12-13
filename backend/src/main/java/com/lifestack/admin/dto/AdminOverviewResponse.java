package com.lifestack.admin.dto;

import java.util.List;

public record AdminOverviewResponse(
        long totalUsers,
        long activeTodayCount,
        long totalLogins,
        List<AdminUserDto> users,
        List<AdminActivityDto> recentActivities
) {
}
