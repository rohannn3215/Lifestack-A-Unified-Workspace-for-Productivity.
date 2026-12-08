package com.lifestack.auth.service;

import java.util.UUID;

public interface LifeStackPrincipal {
    UUID getId();

    String getEmail();

    String getDisplayName();
}
