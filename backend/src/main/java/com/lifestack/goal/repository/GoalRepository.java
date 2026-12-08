package com.lifestack.goal.repository;

import com.lifestack.goal.entity.GoalEntity;
import com.lifestack.goal.entity.GoalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoalRepository extends JpaRepository<GoalEntity, UUID> {

    @EntityGraph(attributePaths = "milestones")
    List<GoalEntity> findByUserIdOrderByCreatedAtDesc(UUID userId);

    @EntityGraph(attributePaths = "milestones")
    List<GoalEntity> findByUserIdAndStatusOrderByTargetDateAscCreatedAtDesc(UUID userId, GoalStatus status);

    @EntityGraph(attributePaths = "milestones")
    Optional<GoalEntity> findByIdAndUserId(UUID id, UUID userId);
}
