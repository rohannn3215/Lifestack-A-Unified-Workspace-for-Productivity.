package com.lifestack.sync;

import com.lifestack.admin.service.UserActivityInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcBackupConfig implements WebMvcConfigurer {

    private final BackupSyncInterceptor backupSyncInterceptor;
    private final UserActivityInterceptor userActivityInterceptor;

    public WebMvcBackupConfig(
            BackupSyncInterceptor backupSyncInterceptor,
            UserActivityInterceptor userActivityInterceptor
    ) {
        this.backupSyncInterceptor = backupSyncInterceptor;
        this.userActivityInterceptor = userActivityInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(userActivityInterceptor)
                .addPathPatterns("/api/v1/**");
        registry.addInterceptor(backupSyncInterceptor)
                .addPathPatterns("/api/v1/**");
    }
}
