package com.lifestack.auth.service;

import com.lifestack.config.SecurityProperties;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

/**
 * Issues and verifies stateless HMAC-SHA256 Bearer tokens for persistent multi-origin sessions.
 */
@Service
public class TokenService {

    private static final String HMAC_ALGO = "HmacSHA256";
    private static final Base64.Encoder B64_URL = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64_URL_DEC = Base64.getUrlDecoder();

    private final SecurityProperties securityProperties;

    public TokenService(SecurityProperties securityProperties) {
        this.securityProperties = securityProperties;
    }

    public IssuedToken issueToken(UUID userId) {
        long ttlSeconds = Math.max(600L, securityProperties.effectiveTtlMinutes() * 60L);
        Instant expiresAt = Instant.now().plusSeconds(ttlSeconds);
        String payload = userId + ":" + expiresAt.getEpochSecond();
        String encodedPayload = B64_URL.encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        String sig = sign(encodedPayload);
        return new IssuedToken(encodedPayload + "." + sig, expiresAt);
    }

    public Optional<UUID> verifyAndExtractUserId(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.trim().split("\\.");
        if (parts.length != 2) {
            return Optional.empty();
        }
        String encodedPayload = parts[0];
        String providedSig = parts[1];
        String expectedSig = sign(encodedPayload);

        if (!MessageDigest.isEqual(
                providedSig.getBytes(StandardCharsets.UTF_8),
                expectedSig.getBytes(StandardCharsets.UTF_8))) {
            return Optional.empty();
        }

        try {
            String payload = new String(B64_URL_DEC.decode(encodedPayload), StandardCharsets.UTF_8);
            String[] fields = payload.split(":");
            if (fields.length != 2) {
                return Optional.empty();
            }
            UUID userId = UUID.fromString(fields[0]);
            long expEpoch = Long.parseLong(fields[1]);
            if (Instant.now().getEpochSecond() >= expEpoch) {
                return Optional.empty();
            }
            return Optional.of(userId);
        } catch (IllegalArgumentException ex) {
            return Optional.empty();
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            byte[] keyBytes = securityProperties.effectiveSecret().getBytes(StandardCharsets.UTF_8);
            mac.init(new SecretKeySpec(keyBytes, HMAC_ALGO));
            byte[] signature = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return B64_URL.encodeToString(signature);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign auth token", ex);
        }
    }

    public record IssuedToken(String token, Instant expiresAt) {
    }
}
