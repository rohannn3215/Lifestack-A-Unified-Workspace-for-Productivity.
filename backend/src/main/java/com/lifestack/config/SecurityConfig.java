package com.lifestack.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lifestack.auth.repository.UserRepository;
import com.lifestack.auth.service.BearerTokenAuthenticationFilter;
import com.lifestack.auth.service.LifeStackOidcUser;
import com.lifestack.auth.service.LifeStackOidcUserService;
import com.lifestack.auth.service.TokenService;
import com.lifestack.common.ApiError;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Session-cookie authentication with CSRF protection, optional Google OAuth2,
 * and strict single-origin CORS.
 */
@Configuration
@EnableWebSecurity
@EnableConfigurationProperties({ CorsProperties.class, AuthProperties.class, OAuth2Properties.class, SecurityProperties.class })
public class SecurityConfig {

        private final CorsProperties corsProperties;
        private final ObjectMapper objectMapper;

        public SecurityConfig(CorsProperties corsProperties, ObjectMapper objectMapper) {
                this.corsProperties = corsProperties;
                this.objectMapper = objectMapper;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http,
                        SecurityContextRepository securityContextRepository,
                        CsrfTokenRepository csrfTokenRepository,
                        ObjectProvider<ClientRegistrationRepository> clientRegistrationRepository,
                        ObjectProvider<LifeStackOidcUserService> oidcUserService,
                        ObjectProvider<TokenService> tokenServiceProvider,
                        ObjectProvider<UserRepository> userRepositoryProvider) throws Exception {
                CsrfTokenRequestAttributeHandler requestHandler = new CsrfTokenRequestAttributeHandler();
                requestHandler.setCsrfRequestAttributeName(null);

                TokenService tokenService = tokenServiceProvider.getIfAvailable();
                UserRepository userRepository = userRepositoryProvider.getIfAvailable();

                String frontendOrigin = corsProperties.allowedOrigin() != null
                                ? corsProperties.allowedOrigin()
                                : "http://localhost:4200";

                RequestMatcher bearerAuthMatcher = request -> {
                        if (tokenService == null) return false;
                        String header = request.getHeader("Authorization");
                        return header != null
                                        && header.startsWith("Bearer ")
                                        && tokenService.verifyAndExtractUserId(header.substring(7)).isPresent();
                };

                http
                                .cors(Customizer.withDefaults())
                                .csrf(csrf -> csrf
                                                .csrfTokenRepository(csrfTokenRepository)
                                                .csrfTokenRequestHandler(requestHandler)
                                                .ignoringRequestMatchers(bearerAuthMatcher))
                                .securityContext(ctx -> ctx.securityContextRepository(securityContextRepository))
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(
                                                                "/api/v1/health",
                                                                "/api/v1/auth/csrf",
                                                                "/api/v1/auth/providers",
                                                                "/api/v1/auth/login",
                                                                "/api/v1/auth/register",
                                                                "/oauth2/**",
                                                                "/login/oauth2/**",
                                                                "/actuator/health",
                                                                "/actuator/info")
                                                .permitAll()
                                                .requestMatchers("/api/v1/admin/**").hasRole("OWNER")
                                                .anyRequest().authenticated())
                                .exceptionHandling(ex -> ex
                                                .authenticationEntryPoint(jsonAuthenticationEntryPoint())
                                                .accessDeniedHandler(jsonAccessDeniedHandler()));

        if (tokenService != null && userRepository != null) {
            http.addFilterBefore(
                    new BearerTokenAuthenticationFilter(tokenService, userRepository),
                    UsernamePasswordAuthenticationFilter.class
            );
        }

        if (clientRegistrationRepository.getIfAvailable() != null && oidcUserService.getIfAvailable() != null) {
            LifeStackOidcUserService userService = oidcUserService.getObject();
            http.oauth2Login(oauth2 -> oauth2
                    .userInfoEndpoint(userInfo -> userInfo.oidcUserService(userService))
                    .successHandler((request, response, authentication) -> {
                        securityContextRepository.saveContext(
                                org.springframework.security.core.context.SecurityContextHolder.getContext(),
                                request,
                                response
                        );
                        String redirectTarget = frontendOrigin + "/dashboard?portal_init=1";
                        if (tokenService != null && authentication.getPrincipal() instanceof LifeStackOidcUser oidcUser) {
                            TokenService.IssuedToken issued = tokenService.issueToken(oidcUser.getId());
                            redirectTarget += "#token=" + issued.token() + "&exp=" + issued.expiresAt().toEpochMilli();
                        }
                        response.sendRedirect(redirectTarget);
                    })
                    .failureHandler((request, response, exception) ->
                            response.sendRedirect(frontendOrigin + "/login?error=unauthorized")
                    )
            );
        }

                return http.build();
        }

        @Bean
        public SecurityContextRepository securityContextRepository() {
                return new HttpSessionSecurityContextRepository();
        }

        @Bean
        public CsrfTokenRepository csrfTokenRepository() {
                HttpSessionCsrfTokenRepository repository = new HttpSessionCsrfTokenRepository();
                repository.setHeaderName("X-CSRF-TOKEN");
                return repository;
        }

        @Bean
        public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
                return configuration.getAuthenticationManager();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration config = new CorsConfiguration();
                String origin = corsProperties.allowedOrigin() != null
                                ? corsProperties.allowedOrigin()
                                : "http://localhost:4200";
                config.setAllowedOrigins(List.of(origin));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(List.of("Content-Type", "Authorization", "X-CSRF-TOKEN", "X-XSRF-TOKEN"));
                config.setAllowCredentials(true);
                config.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", config);
                return source;
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder(12);
        }

        private AuthenticationEntryPoint jsonAuthenticationEntryPoint() {
                return (request, response, authException) -> writeJsonError(
                                response,
                                HttpStatus.UNAUTHORIZED,
                                "Authentication required",
                                request.getRequestURI());
        }

        private AccessDeniedHandler jsonAccessDeniedHandler() {
                return (request, response, accessDeniedException) -> writeJsonError(
                                response,
                                HttpStatus.FORBIDDEN,
                                "Access denied",
                                request.getRequestURI());
        }

        private void writeJsonError(
                        HttpServletResponse response,
                        HttpStatus status,
                        String message,
                        String path) throws IOException {
                response.setStatus(status.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                ApiError error = ApiError.of(status.value(), status.getReasonPhrase(), message, path);
                objectMapper.writeValue(response.getOutputStream(), error);
        }
}
