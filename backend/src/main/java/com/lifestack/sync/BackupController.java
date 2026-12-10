package com.lifestack.sync;

import com.lifestack.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/system")
public class BackupController {

    private final BackupSyncService backupSyncService;

    public BackupController(BackupSyncService backupSyncService) {
        this.backupSyncService = backupSyncService;
    }

    @GetMapping("/backup-status")
    public ApiResponse<BackupStatusResponse> getBackupStatus() {
        return ApiResponse.ok(backupSyncService.getStatus());
    }

    @PostMapping("/backup-sync")
    public ApiResponse<BackupStatusResponse> triggerSync() {
        return ApiResponse.ok(backupSyncService.syncNow(), "Local backup sync completed");
    }
}
