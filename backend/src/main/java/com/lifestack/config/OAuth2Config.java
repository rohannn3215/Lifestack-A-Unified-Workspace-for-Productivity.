package com.lifestack.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;

@Configuration
public class OAuth2Config {

    @Bean
    @ConditionalOnExpression(
            "!'${app.oauth2.google.client-id:}'.isBlank() && !'${app.oauth2.google.client-secret:}'.isBlank()"
    )
    public ClientRegistrationRepository clientRegistrationRepository(OAuth2Properties oauth2Properties) {
        ClientRegistration google = CommonOAuth2Provider.GOOGLE.getBuilder("google")
                .clientId(oauth2Properties.google().clientId().trim())
                .clientSecret(oauth2Properties.google().clientSecret().trim())
                .scope("openid", "profile", "email")
                .build();
        return new InMemoryClientRegistrationRepository(google);
    }
}
