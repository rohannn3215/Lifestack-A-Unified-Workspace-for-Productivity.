package com.lifestack.auth.service;

import com.lifestack.auth.entity.UserEntity;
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
 * Controlled account bootstrapper & single-user credential synchronizer.
 * Ensures the single authorized account matches environment configuration without creating extra users.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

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
        String email = authProperties.adminEmail();
        String password = authProperties.adminPassword();
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            if (userRepository.count() == 0) {
                log.warn("No user exists and LIFESTACK_ADMIN_EMAIL / LIFESTACK_ADMIN_PASSWORD are not configured.");
            }
            return;
        }

        String normalizedEmail = email.trim().toLowerCase();
        String configuredName = authProperties.adminName();

        long count = userRepository.count();
        if (count == 0) {
            UserEntity owner = new UserEntity();
            owner.setEmail(normalizedEmail);
            owner.setPasswordHash(passwordEncoder.encode(password));
            if (configuredName != null && !configuredName.isBlank()) {
                owner.setDisplayName(configuredName.trim());
            }
            userRepository.save(owner);
            log.info("Bootstrapped single authorized LifeStack account for {}", owner.getEmail());
            return;
        }

        if (count == 1) {
            UserEntity soleUser = userRepository.findAll().getFirst();
            boolean changed = false;
            if (!soleUser.getEmail().equalsIgnoreCase(normalizedEmail)) {
                soleUser.setEmail(normalizedEmail);
                changed = true;
            }
            if (!passwordEncoder.matches(password, soleUser.getPasswordHash())) {
                soleUser.setPasswordHash(passwordEncoder.encode(password));
                changed = true;
            }
            if (configuredName != null && !configuredName.isBlank()
                    && !configuredName.trim().equals(soleUser.getDisplayName())) {
                soleUser.setDisplayName(configuredName.trim());
                changed = true;
            }
            if (changed) {
                userRepository.save(soleUser);
                log.info("Synchronized single authorized LifeStack account for {}", soleUser.getEmail());
            }
        }
    }
}
