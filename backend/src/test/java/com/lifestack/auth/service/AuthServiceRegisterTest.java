package com.lifestack.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.lifestack.admin.service.UserActivityService;
import com.lifestack.auth.dto.AuthUserResponse;
import com.lifestack.auth.dto.RegisterRequest;
import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.common.exception.BusinessRuleException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.DefaultCsrfToken;

@ExtendWith(MockitoExtension.class)
class AuthServiceRegisterTest {

    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private SecurityContextRepository securityContextRepository;
    @Mock
    private CsrfTokenRepository csrfTokenRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private UserActivityService userActivityService;
    @Mock
    private TokenService tokenService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerCreatesRegularUserAndEstablishesSession() {
        when(userRepository.existsByEmailIgnoreCase("alex@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("$2a$encoded");
        when(userRepository.save(any(UserEntity.class))).thenAnswer(inv -> {
            UserEntity u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
        when(csrfTokenRepository.generateToken(any()))
                .thenReturn(new DefaultCsrfToken("X-CSRF-TOKEN", "_csrf", "csrf-123"));
        when(tokenService.issueToken(any(UUID.class)))
                .thenReturn(new TokenService.IssuedToken("tok.sig", Instant.now().plusSeconds(1800)));

        HttpServletRequest req = mock(HttpServletRequest.class);
        HttpServletResponse res = mock(HttpServletResponse.class);

        AuthUserResponse created = authService.register(
                new RegisterRequest("Alex@Example.com", "secret123", "Alex Rivera"),
                req,
                res
        );

        assertThat(created.email()).isEqualTo("alex@example.com");
        assertThat(created.displayName()).isEqualTo("Alex Rivera");
        assertThat(created.role()).isEqualTo(UserRole.USER);
        assertThat(created.csrfToken()).isEqualTo("csrf-123");
        assertThat(created.accessToken()).isEqualTo("tok.sig");
        verify(userActivityService).recordLogin(any(UserEntity.class), any(AuthProvider.class), org.mockito.ArgumentMatchers.eq(true));
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("alex@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("alex@example.com", "secret123", "Alex"),
                mock(HttpServletRequest.class),
                mock(HttpServletResponse.class)
        )).isInstanceOf(BusinessRuleException.class);
    }
}
