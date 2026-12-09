package com.lifestack.task.dto;

import com.lifestack.badge.dto.EarnedBadgeDto;
import java.util.List;

public record TaskCelebrationDto(
        boolean dayCompleted,
        int currentStreakDays,
        List<EarnedBadgeDto> newlyEarnedBadges
) {
}
