package com.lifestack.admin.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifestack.admin.dto.AdminOverviewResponse;
import com.lifestack.admin.service.AdminService;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.service.LifeStackUserDetails;
import com.lifestack.config.SecurityConfig;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;

    @Test
    void regularUserReceives403OnAdminOverview() throws Exception {
        UserEntity regularUser = new UserEntity();
        regularUser.setId(UUID.randomUUID());
        regularUser.setEmail("someone@example.com");
        regularUser.setPasswordHash("encoded");
        regularUser.setRole(UserRole.USER);

        mockMvc.perform(get("/api/v1/admin/overview").with(user(new LifeStackUserDetails(regularUser))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void designatedOwnerCanAccessAdminOverview() throws Exception {
        UserEntity owner = new UserEntity();
        owner.setId(UUID.randomUUID());
        owner.setEmail("rohanjadhav41247@gmail.com");
        owner.setDisplayName("Rohan");
        owner.setPasswordHash("encoded");
        owner.setRole(UserRole.OWNER);

        when(adminService.getOverview()).thenReturn(
                new AdminOverviewResponse(2L, 1L, 5L, List.of(), List.of())
        );

        mockMvc.perform(get("/api/v1/admin/overview").with(user(new LifeStackUserDetails(owner))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUsers").value(2))
                .andExpect(jsonPath("$.data.totalLogins").value(5));
    }
}
