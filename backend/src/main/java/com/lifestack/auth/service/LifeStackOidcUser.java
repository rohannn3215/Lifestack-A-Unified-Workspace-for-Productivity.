package com.lifestack.auth.service;

import com.lifestack.auth.entity.UserRole;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

public class LifeStackOidcUser implements OidcUser, LifeStackPrincipal {

    private final OidcUser delegate;
    private final UUID userId;
    private final String email;
    private final String displayName;
    private final UserRole role;

    public LifeStackOidcUser(OidcUser delegate, UUID userId, String email, String displayName, UserRole role) {
        this.delegate = delegate;
        this.userId = userId;
        this.email = email;
        this.displayName = displayName;
        this.role = role != null ? role : UserRole.USER;
    }

    @Override
    public UUID getId() {
        return userId;
    }

    @Override
    public String getEmail() {
        return email;
    }

    @Override
    public String getDisplayName() {
        return displayName;
    }

    @Override
    public UserRole getRole() {
        return role;
    }

    @Override
    public Map<String, Object> getClaims() {
        return delegate.getClaims();
    }

    @Override
    public OidcUserInfo getUserInfo() {
        return delegate.getUserInfo();
    }

    @Override
    public OidcIdToken getIdToken() {
        return delegate.getIdToken();
    }

    @Override
    public Map<String, Object> getAttributes() {
        return delegate.getAttributes();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getName() {
        return email;
    }
}
