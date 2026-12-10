package com.lifestack.sync;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Set;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Schedules a non-blocking local backup sync after any successful mutating API request.
 */
@Component
public class BackupSyncInterceptor implements HandlerInterceptor {

    private static final Set<String> MUTATING_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");

    private final ObjectProvider<BackupSyncService> backupSyncServiceProvider;

    public BackupSyncInterceptor(ObjectProvider<BackupSyncService> backupSyncServiceProvider) {
        this.backupSyncServiceProvider = backupSyncServiceProvider;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler,
            Exception ex
    ) {
        if (ex != null) {
            return;
        }
        String method = request.getMethod();
        int status = response.getStatus();
        if (MUTATING_METHODS.contains(method) && status >= 200 && status < 300) {
            String path = request.getRequestURI();
            if (!"/api/v1/system/backup-sync".equals(path)) {
                backupSyncServiceProvider.ifAvailable(BackupSyncService::scheduleDebouncedSync);
            }
        }
    }
}
