package com.lifestack.auth.controller;

import com.lifestack.auth.dto.AuthUserResponse;
import com.lifestack.auth.dto.CsrfResponse;
import com.lifestack.auth.dto.LoginRequest;
import com.lifestack.auth.dto.RegisterRequest;
import com.lifestack.auth.service.AuthService;
import com.lifestack.auth.service.LifeStackPrincipal;
import com.lifestack.common.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final ObjectProvider<ClientRegistrationRepository> clientRegistrationRepository;

    public AuthController(
            AuthService authService,
            ObjectProvider<ClientRegistrationRepository> clientRegistrationRepository
    ) {
        this.authService = authService;
        this.clientRegistrationRepository = clientRegistrationRepository;
    }

    @GetMapping("/providers")
    public ApiResponse<Map<String, Boolean>> providers() {
        ClientRegistrationRepository repo = clientRegistrationRepository.getIfAvailable();
        boolean googleEnabled = repo != null && repo.findByRegistrationId("google") != null;
        return ApiResponse.ok(Map.of("googleEnabled", googleEnabled));
    }

    @GetMapping("/csrf")
    public ApiResponse<CsrfResponse> csrf(HttpServletRequest request, HttpServletResponse response) {
        return ApiResponse.ok(authService.getOrCreateCsrfToken(request, response));
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AuthUserResponse> register(
            @Valid @RequestBody RegisterRequest registerRequest,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        return ApiResponse.ok(authService.register(registerRequest, request, response), "Account created");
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
    public ApiResponse<AuthUserResponse> me(@AuthenticationPrincipal LifeStackPrincipal principal) {
        return ApiResponse.ok(
                AuthUserResponse.of(principal.getId(), principal.getEmail(), principal.getDisplayName(), principal.getRole())
        );
    }
}
