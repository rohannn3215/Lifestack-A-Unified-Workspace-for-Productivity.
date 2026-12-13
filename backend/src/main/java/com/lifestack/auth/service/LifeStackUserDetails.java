package com.lifestack.auth.service;

import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class LifeStackUserDetails implements UserDetails, LifeStackPrincipal {

    private final UUID id;
    private final String email;
    private final String displayName;
    private final UserRole role;
    private final String passwordHash;

    public LifeStackUserDetails(UserEntity user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.displayName = resolveDisplayName(user.getDisplayName(), user.getEmail());
        this.role = user.getRole() != null ? user.getRole() : UserRole.USER;
        this.passwordHash = user.getPasswordHash();
    }

    @Override
    public UUID getId() {
        return id;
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
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    public static String resolveDisplayName(String storedDisplayName, String email) {
        if (storedDisplayName != null && !storedDisplayName.isBlank()) {
            return storedDisplayName.trim();
        }
        if (email == null || email.isBlank()) {
            return "User";
        }
        String localPart = email.split("@")[0];
        if (localPart.isBlank()) {
            return "User";
        }
        return Character.toUpperCase(localPart.charAt(0)) + localPart.substring(1);
    }
}
