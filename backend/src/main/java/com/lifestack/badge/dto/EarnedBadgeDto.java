package com.lifestack.badge.dto;

import com.lifestack.badge.entity.BadgeType;
import com.lifestack.badge.entity.EarnedBadgeEntity;
import java.time.Instant;
import java.util.UUID;

public record EarnedBadgeDto(
        UUID id,
        BadgeType badgeType,
        String periodKey,
        String title,
        String subtitle,
        Instant earnedAt
) {
    public static EarnedBadgeDto from(EarnedBadgeEntity entity) {
        return new EarnedBadgeDto(
                entity.getId(),
                entity.getBadgeType(),
                entity.getPeriodKey(),
                entity.getTitle(),
                entity.getSubtitle(),
                entity.getEarnedAt()
        );
    }
}
