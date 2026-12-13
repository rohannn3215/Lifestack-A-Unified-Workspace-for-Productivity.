package com.lifestack.auth.service;

import com.lifestack.auth.entity.UserRole;
import java.util.UUID;

public interface LifeStackPrincipal {
    UUID getId();

    String getEmail();

    String getDisplayName();

    UserRole getRole();
}
