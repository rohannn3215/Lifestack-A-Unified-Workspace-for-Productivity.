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
 * Controlled one-time account bootstrapper for single-user deployment.
 * Only creates an account when the users table is completely empty and credentials are configured.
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
        if (userRepository.count() > 0) {
            return;
        }
        String email = authProperties.adminEmail();
        String password = authProperties.adminPassword();
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            log.warn("No user exists and LIFESTACK_ADMIN_EMAIL / LIFESTACK_ADMIN_PASSWORD are not configured.");
            return;
        }

        UserEntity owner = new UserEntity();
        owner.setEmail(email.trim().toLowerCase());
        owner.setPasswordHash(passwordEncoder.encode(password));
        userRepository.save(owner);
        log.info("Bootstrapped single authorized LifeStack account for {}", owner.getEmail());
    }
}
