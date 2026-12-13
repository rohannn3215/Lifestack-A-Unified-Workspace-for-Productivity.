package com.lifestack.auth.service;

import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.config.AuthProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures the designated Owner account (rohanjadhav41247@gmail.com) exists
 * with OWNER role while allowing arbitrary other users to register and sign in.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    public static final String OWNER_EMAIL = "rohanjadhav41247@gmail.com";

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthProperties authProperties;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthProperties authProperties
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authProperties = authProperties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String configuredEmail = authProperties.adminEmail();
        String password = authProperties.adminPassword();
        String configuredName = authProperties.adminName();

        // Always enforce OWNER role on the designated owner account if present
        userRepository.findByEmailIgnoreCase(OWNER_EMAIL).ifPresent(owner -> {
            if (owner.getRole() != UserRole.OWNER) {
                owner.setRole(UserRole.OWNER);
                userRepository.save(owner);
                log.info("Promoted {} to OWNER role", owner.getEmail());
            }
        });

        if (configuredEmail == null || configuredEmail.isBlank() || password == null || password.isBlank()) {
            return;
        }

        String normalizedEmail = configuredEmail.trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresentOrElse(
                existing -> {
                    boolean changed = false;
                    if (OWNER_EMAIL.equalsIgnoreCase(existing.getEmail()) && existing.getRole() != UserRole.OWNER) {
                        existing.setRole(UserRole.OWNER);
                        changed = true;
                    }
                    if (!passwordEncoder.matches(password, existing.getPasswordHash())) {
                        existing.setPasswordHash(passwordEncoder.encode(password));
                        changed = true;
                    }
                    if (configuredName != null && !configuredName.isBlank()
                            && !configuredName.trim().equals(existing.getDisplayName())) {
                        existing.setDisplayName(configuredName.trim());
                        changed = true;
                    }
                    if (changed) {
                        userRepository.save(existing);
                        log.info("Synchronized LifeStack owner account for {}", existing.getEmail());
                    }
                },
                () -> {
                    if (userRepository.count() == 0) {
                        UserEntity owner = new UserEntity();
                        owner.setEmail(normalizedEmail);
                        owner.setPasswordHash(passwordEncoder.encode(password));
                        owner.setRole(OWNER_EMAIL.equalsIgnoreCase(normalizedEmail) ? UserRole.OWNER : UserRole.USER);
                        owner.setAuthProvider(AuthProvider.EMAIL);
                        if (configuredName != null && !configuredName.isBlank()) {
                            owner.setDisplayName(configuredName.trim());
                        }
                        userRepository.save(owner);
                        log.info("Bootstrapped LifeStack account for {}", owner.getEmail());
                    }
                }
        );
    }
}
