package com.lifestack.auth.controller;

import com.lifestack.auth.dto.AuthUserResponse;
import com.lifestack.auth.dto.CsrfResponse;
import com.lifestack.auth.dto.LoginRequest;
import com.lifestack.auth.service.AuthService;
import com.lifestack.auth.service.LifeStackUserDetails;
import com.lifestack.common.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/csrf")
    public ApiResponse<CsrfResponse> csrf(HttpServletRequest request, HttpServletResponse response) {
        return ApiResponse.ok(authService.getOrCreateCsrfToken(request, response));
    }

    @PostMapping("/login")
    public ApiResponse<AuthUserResponse> login(
            @Valid @RequestBody LoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        return ApiResponse.ok(authService.login(loginRequest, request, response), "Signed in");
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        authService.logout(request, response);
        return ApiResponse.ok(null, "Signed out");
    }

    @GetMapping("/me")
    public ApiResponse<AuthUserResponse> me(@AuthenticationPrincipal LifeStackUserDetails principal) {
        return ApiResponse.ok(AuthUserResponse.of(principal.getId(), principal.getEmail()));
    }
}
