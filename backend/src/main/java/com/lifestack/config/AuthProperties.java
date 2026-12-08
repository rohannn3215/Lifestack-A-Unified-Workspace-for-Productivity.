package com.lifestack.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.auth")
public record AuthProperties(
        String adminEmail,
        String adminPassword,
        String adminName,
        String allowedGoogleEmail
) {
}
