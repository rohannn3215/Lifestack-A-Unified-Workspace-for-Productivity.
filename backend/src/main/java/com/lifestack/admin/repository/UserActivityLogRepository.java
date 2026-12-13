package com.lifestack.admin.repository;

import com.lifestack.admin.entity.UserActivityLogEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserActivityLogRepository extends JpaRepository<UserActivityLogEntity, UUID> {
    List<UserActivityLogEntity> findTop40ByOrderByCreatedAtDesc();
}
