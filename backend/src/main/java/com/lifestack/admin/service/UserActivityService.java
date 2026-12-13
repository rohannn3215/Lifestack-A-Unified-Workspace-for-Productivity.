package com.lifestack.admin.service;

import com.lifestack.admin.entity.UserActivityLogEntity;
import com.lifestack.admin.repository.UserActivityLogRepository;
import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.repository.UserRepository;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserActivityService {

    private static final Logger log = LoggerFactory.getLogger(UserActivityService.class);

    private final UserRepository userRepository;
    private final UserActivityLogRepository activityLogRepository;

    public UserActivityService(
            UserRepository userRepository,
            UserActivityLogRepository activityLogRepository
    ) {
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public void recordLogin(UserEntity user, AuthProvider provider, boolean isSignup) {
        user.setAuthProvider(provider);
        user.setLastLoginAt(Instant.now());
        user.setLoginCount(user.getLoginCount() + 1);
        userRepository.save(user);

        String actionType = isSignup
                ? (provider == AuthProvider.GOOGLE ? "GOOGLE_SIGNUP" : "SIGNUP")
                : (provider == AuthProvider.GOOGLE ? "GOOGLE_LOGIN" : "LOGIN");
        String description = isSignup
                ? "Created workspace account via " + (provider == AuthProvider.GOOGLE ? "Google" : "Email")
                : "Signed in via " + (provider == AuthProvider.GOOGLE ? "Google" : "Email");

        saveLog(user.getId(), actionType, description);
    }

    @Transactional
    public void recordAction(UUID userId, String actionType, String description) {
        try {
            saveLog(userId, actionType, description);
        } catch (Exception ex) {
            log.warn("Failed to record user activity log: {}", ex.getMessage());
        }
    }

    private void saveLog(UUID userId, String actionType, String description) {
        UserActivityLogEntity entry = new UserActivityLogEntity();
        entry.setUserId(userId);
        entry.setActionType(actionType);
        entry.setDescription(description.length() > 255 ? description.substring(0, 255) : description);
        activityLogRepository.save(entry);
    }
}
