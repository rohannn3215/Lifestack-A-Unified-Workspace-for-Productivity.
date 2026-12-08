package com.lifestack.goal.repository;

import com.lifestack.goal.entity.MilestoneEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MilestoneRepository extends JpaRepository<MilestoneEntity, UUID> {

    @Query("""
            SELECT m FROM MilestoneEntity m
            JOIN FETCH m.goal g
            WHERE m.id = :id AND g.userId = :userId
            """)
    Optional<MilestoneEntity> findByIdAndGoalUserId(@Param("id") UUID id, @Param("userId") UUID userId);
}
