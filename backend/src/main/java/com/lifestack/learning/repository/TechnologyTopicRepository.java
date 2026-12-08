package com.lifestack.learning.repository;

import com.lifestack.learning.entity.TechnologyTopicEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TechnologyTopicRepository extends JpaRepository<TechnologyTopicEntity, UUID> {

    @Query("""
            SELECT tt FROM TechnologyTopicEntity tt
            JOIN FETCH tt.technology tech
            WHERE tt.id = :id AND tech.userId = :userId
            """)
    Optional<TechnologyTopicEntity> findByIdAndTechnologyUserId(
            @Param("id") UUID id,
            @Param("userId") UUID userId
    );
}
