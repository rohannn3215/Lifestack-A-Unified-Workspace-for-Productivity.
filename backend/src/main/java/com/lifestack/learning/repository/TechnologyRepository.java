package com.lifestack.learning.repository;

import com.lifestack.learning.entity.TechnologyEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TechnologyRepository extends JpaRepository<TechnologyEntity, UUID> {

    @EntityGraph(attributePaths = "topics")
    List<TechnologyEntity> findByUserIdOrderByNameAsc(UUID userId);

    @EntityGraph(attributePaths = "topics")
    Optional<TechnologyEntity> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByUserIdAndNameIgnoreCase(UUID userId, String name);

    Optional<TechnologyEntity> findByUserIdAndNameIgnoreCase(UUID userId, String name);
}
