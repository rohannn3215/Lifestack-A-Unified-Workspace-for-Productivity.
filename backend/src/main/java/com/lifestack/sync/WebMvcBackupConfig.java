package com.lifestack.sync;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcBackupConfig implements WebMvcConfigurer {

    private final BackupSyncInterceptor backupSyncInterceptor;

    public WebMvcBackupConfig(BackupSyncInterceptor backupSyncInterceptor) {
        this.backupSyncInterceptor = backupSyncInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(backupSyncInterceptor)
                .addPathPatterns("/api/v1/**");
    }
}
