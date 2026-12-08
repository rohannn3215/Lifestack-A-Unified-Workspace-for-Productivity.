package com.lifestack.codevault.repository;

import com.lifestack.codevault.entity.CodeFileEntity;
import com.lifestack.codevault.entity.CodeNodeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CodeFileRepository extends JpaRepository<CodeFileEntity, UUID> {

    Optional<CodeFileEntity> findByIdAndUserId(UUID id, UUID userId);

    @Query("""
            SELECT c FROM CodeFileEntity c
            WHERE c.userId = :userId AND c.parentId IS NULL
            ORDER BY CASE WHEN c.type = com.lifestack.codevault.entity.CodeNodeType.FOLDER THEN 0 ELSE 1 END,
                     LOWER(c.name) ASC
            """)
    List<CodeFileEntity> findRootItems(@Param("userId") UUID userId);

    @Query("""
            SELECT c FROM CodeFileEntity c
            WHERE c.userId = :userId AND c.parentId = :parentId
            ORDER BY CASE WHEN c.type = com.lifestack.codevault.entity.CodeNodeType.FOLDER THEN 0 ELSE 1 END,
                     LOWER(c.name) ASC
            """)
    List<CodeFileEntity> findChildren(@Param("userId") UUID userId, @Param("parentId") UUID parentId);

    List<CodeFileEntity> findByUserIdAndTypeAndNameContainingIgnoreCaseOrderByUpdatedAtDesc(
            UUID userId,
            CodeNodeType type,
            String name
    );

    List<CodeFileEntity> findTop8ByUserIdAndTypeOrderByUpdatedAtDesc(UUID userId, CodeNodeType type);

    Optional<CodeFileEntity> findByUserIdAndParentIdIsNullAndNameIgnoreCase(UUID userId, String name);

    Optional<CodeFileEntity> findByUserIdAndParentIdAndNameIgnoreCase(UUID userId, UUID parentId, String name);
}
