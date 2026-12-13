package com.lifestack.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.lifestack.config.SecurityProperties;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class TokenServiceTest {

    @Test
    void issuedTokenVerifiesAndExtractsUserId() {
        TokenService service = new TokenService(new SecurityProperties("test-secret-key-1234", 30));
        UUID userId = UUID.randomUUID();

        TokenService.IssuedToken issued = service.issueToken(userId);
        assertThat(issued.token()).contains(".");
        assertThat(service.verifyAndExtractUserId(issued.token())).contains(userId);
    }

    @Test
    void tamperedTokenIsRejected() {
        TokenService service = new TokenService(new SecurityProperties("test-secret-key-1234", 30));
        UUID userId = UUID.randomUUID();

        TokenService.IssuedToken issued = service.issueToken(userId);
        String tampered = issued.token() + "x";
        assertThat(service.verifyAndExtractUserId(tampered)).isEmpty();
    }
}
