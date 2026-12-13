package com.lifestack.auth.service;

import com.lifestack.admin.service.UserActivityService;
import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.repository.UserRepository;
import java.util.Optional;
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
 * Supports Google OAuth2 sign-in for any verified Google account,
 * automatically provisioning personal workspaces and tracking login activity.
 */
@Service
public class LifeStackOidcUserService extends OidcUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserActivityService userActivityService;

    public LifeStackOidcUserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            UserActivityService userActivityService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userActivityService = userActivityService;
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
        String googleName = firstNonBlank(oidcUser.getGivenName(), oidcUser.getFullName());

        Optional<UserEntity> existing = userRepository.findByEmailIgnoreCase(normalizedEmail);
        boolean isNewSignup = existing.isEmpty();

        UserEntity user = existing.orElseGet(() -> {
            UserEntity created = new UserEntity();
            created.setEmail(normalizedEmail);
            created.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            created.setDisplayName(googleName);
            created.setRole(AdminBootstrapRunner.OWNER_EMAIL.equalsIgnoreCase(normalizedEmail)
                    ? UserRole.OWNER
                    : UserRole.USER);
            created.setAuthProvider(AuthProvider.GOOGLE);
            return userRepository.save(created);
        });

        if (googleName != null && (user.getDisplayName() == null || user.getDisplayName().isBlank())) {
            user.setDisplayName(googleName);
        }
        if (AdminBootstrapRunner.OWNER_EMAIL.equalsIgnoreCase(user.getEmail()) && user.getRole() != UserRole.OWNER) {
            user.setRole(UserRole.OWNER);
        }

        userActivityService.recordLogin(user, AuthProvider.GOOGLE, isNewSignup);

        String resolvedName = LifeStackUserDetails.resolveDisplayName(user.getDisplayName(), user.getEmail());
        return new LifeStackOidcUser(oidcUser, user.getId(), user.getEmail(), resolvedName, user.getRole());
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
