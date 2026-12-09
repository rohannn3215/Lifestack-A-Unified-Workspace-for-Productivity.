package com.lifestack.badge.dto;

import java.util.List;

public record BadgesOverviewResponse(
        int totalGoldenBadges,
        int totalPlatinumBadges,
        BadgeProgressDto weeklyProgress,
        BadgeProgressDto monthlyProgress,
        List<EarnedBadgeDto> badges
) {
}
