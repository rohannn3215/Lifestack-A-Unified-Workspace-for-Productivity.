package com.lifestack.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(
        String secret,
        long tokenTtlMinutes
) {
    public long effectiveTtlMinutes() {
        return tokenTtlMinutes > 0 ? tokenTtlMinutes : 30L;
    }

    public String effectiveSecret() {
        return (secret != null && !secret.isBlank()) ? secret : "lifestack-local-dev-secret-change-me";
    }
}
