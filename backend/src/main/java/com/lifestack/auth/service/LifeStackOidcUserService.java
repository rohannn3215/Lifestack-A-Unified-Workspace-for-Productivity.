package com.lifestack.auth.service;

import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.config.AuthProperties;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Restricts Google OAuth2 sign-in strictly to the authorized single LifeStack account.
 */
@Service
public class LifeStackOidcUserService extends OidcUserService {

    private final UserRepository userRepository;
    private final AuthProperties authProperties;
    private final PasswordEncoder passwordEncoder;

    public LifeStackOidcUserService(
            UserRepository userRepository,
            AuthProperties authProperties,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.authProperties = authProperties;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public OidcUser loadUser(OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        OidcUser oidcUser = super.loadUser(userRequest);
        String email = oidcUser.getEmail();
        Boolean verified = oidcUser.getEmailVerified();

        if (email == null || email.isBlank() || !Boolean.TRUE.equals(verified)) {
            throw new OAuth2AuthenticationException(
                    new OAuth2Error("unverified_email"),
                    "Verified Google email is required"
            );
        }

        String normalizedEmail = email.trim().toLowerCase();
        UserEntity user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseGet(() -> resolveAuthorizedAlias(normalizedEmail));

        String googleName = firstNonBlank(oidcUser.getGivenName(), oidcUser.getFullName());
        boolean dirty = false;
        if (!user.getEmail().equalsIgnoreCase(normalizedEmail)) {
            user.setEmail(normalizedEmail);
            dirty = true;
        }
        if (googleName != null && !googleName.equals(user.getDisplayName())) {
            user.setDisplayName(googleName);
            dirty = true;
        }
        if (dirty) {
            user = userRepository.save(user);
        }

        String resolvedName = LifeStackUserDetails.resolveDisplayName(user.getDisplayName(), user.getEmail());
        return new LifeStackOidcUser(oidcUser, user.getId(), user.getEmail(), resolvedName);
    }

    private UserEntity resolveAuthorizedAlias(String normalizedEmail) {
        String allowedGoogleEmail = authProperties.allowedGoogleEmail();
        if (allowedGoogleEmail != null && allowedGoogleEmail.trim().equalsIgnoreCase(normalizedEmail)) {
            return userRepository.findAll().stream()
                    .findFirst()
                    .orElseGet(() -> createSingleOwner(normalizedEmail));
        }

        throw new OAuth2AuthenticationException(
                new OAuth2Error("unauthorized_account"),
                "This Google account is not authorized for LifeStack"
        );
    }

    private UserEntity createSingleOwner(String normalizedEmail) {
        UserEntity owner = new UserEntity();
        owner.setEmail(normalizedEmail);
        owner.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        return userRepository.save(owner);
    }

    private String firstNonBlank(String primary, String fallback) {
        if (primary != null && !primary.isBlank()) {
            return primary.trim();
        }
        if (fallback != null && !fallback.isBlank()) {
            return fallback.trim().split("\\s+")[0];
        }
        return null;
    }
}
