package com.lifestack.admin.controller;

import com.lifestack.admin.dto.AdminOverviewResponse;
import com.lifestack.admin.service.AdminService;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.service.LifeStackPrincipal;
import com.lifestack.common.ApiResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private static final String OWNER_EMAIL = "rohanjadhav41247@gmail.com";

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ApiResponse<AdminOverviewResponse> overview(@AuthenticationPrincipal LifeStackPrincipal principal) {
        if (principal == null
                || principal.getRole() != UserRole.OWNER
                || !OWNER_EMAIL.equalsIgnoreCase(principal.getEmail())) {
            throw new AccessDeniedException("Owner access required");
        }
        return ApiResponse.ok(adminService.getOverview());
    }
}
