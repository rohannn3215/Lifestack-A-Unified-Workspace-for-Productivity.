package com.lifestack.auth.service;

import com.lifestack.admin.service.UserActivityService;
import com.lifestack.auth.dto.AuthUserResponse;
import com.lifestack.auth.dto.CsrfResponse;
import com.lifestack.auth.dto.LoginRequest;
import com.lifestack.auth.dto.RegisterRequest;
import com.lifestack.auth.entity.AuthProvider;
import com.lifestack.auth.entity.UserEntity;
import com.lifestack.auth.entity.UserRole;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.common.exception.BusinessRuleException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final CsrfTokenRepository csrfTokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserActivityService userActivityService;
    private final TokenService tokenService;

    public AuthService(
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository,
            CsrfTokenRepository csrfTokenRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            UserActivityService userActivityService,
            TokenService tokenService
    ) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.csrfTokenRepository = csrfTokenRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userActivityService = userActivityService;
        this.tokenService = tokenService;
    }

    public CsrfResponse getOrCreateCsrfToken(HttpServletRequest request, HttpServletResponse response) {
        CsrfToken token = csrfTokenRepository.loadToken(request);
        if (token == null) {
            token = csrfTokenRepository.generateToken(request);
            csrfTokenRepository.saveToken(token, request, response);
        }
        return new CsrfResponse(token.getToken(), token.getHeaderName());
    }

    @Transactional
    public AuthUserResponse register(
            RegisterRequest registerRequest,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        String normalizedEmail = registerRequest.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessRuleException("An account with this email already exists. Please sign in.");
        }

        UserEntity user = new UserEntity();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(registerRequest.password()));
        if (registerRequest.displayName() != null && !registerRequest.displayName().isBlank()) {
            user.setDisplayName(registerRequest.displayName().trim());
        }
        user.setRole(AdminBootstrapRunner.OWNER_EMAIL.equalsIgnoreCase(normalizedEmail)
                ? UserRole.OWNER
                : UserRole.USER);
        user.setAuthProvider(AuthProvider.EMAIL);

        user = userRepository.save(user);
        userActivityService.recordLogin(user, AuthProvider.EMAIL, true);

        LifeStackUserDetails details = new LifeStackUserDetails(user);
        Authentication authentication = UsernamePasswordAuthenticationToken.authenticated(
                details, null, details.getAuthorities()
        );
        return establishSession(authentication, details, request, response);
    }

    @Transactional
    public AuthUserResponse login(
            LoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(
                        loginRequest.email().trim().toLowerCase(),
                        loginRequest.password()
                )
        );

        LifeStackUserDetails details = (LifeStackUserDetails) authentication.getPrincipal();
        userRepository.findById(details.getId()).ifPresent(user ->
                userActivityService.recordLogin(user, AuthProvider.EMAIL, false)
        );

        return establishSession(authentication, details, request, response);
    }

    public void logout(HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        new SecurityContextLogoutHandler().logout(request, response, auth);
    }

    public AuthUserResponse currentUserResponse(LifeStackPrincipal principal) {
        TokenService.IssuedToken issued = tokenService.issueToken(principal.getId());
        return AuthUserResponse.of(
                principal.getId(),
                principal.getEmail(),
                principal.getDisplayName(),
                principal.getRole(),
                issued.token(),
                issued.expiresAt()
        );
    }

    private AuthUserResponse establishSession(
            Authentication authentication,
            LifeStackUserDetails details,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        request.getSession(true);
        request.changeSessionId();

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        CsrfToken csrfToken = csrfTokenRepository.generateToken(request);
        csrfTokenRepository.saveToken(csrfToken, request, response);

        TokenService.IssuedToken issued = tokenService.issueToken(details.getId());

        return new AuthUserResponse(
                details.getId(),
                details.getEmail(),
                details.getDisplayName(),
                details.getRole(),
                csrfToken.getToken(),
                issued.token(),
                issued.expiresAt()
        );
    }
}
