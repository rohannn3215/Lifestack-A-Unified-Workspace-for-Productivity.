package com.lifestack.badge.repository;

import com.lifestack.badge.entity.BadgeType;
import com.lifestack.badge.entity.EarnedBadgeEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EarnedBadgeRepository extends JpaRepository<EarnedBadgeEntity, UUID> {

    List<EarnedBadgeEntity> findByUserIdOrderByEarnedAtDesc(UUID userId);

    boolean existsByUserIdAndBadgeTypeAndPeriodKey(UUID userId, BadgeType badgeType, String periodKey);
}
