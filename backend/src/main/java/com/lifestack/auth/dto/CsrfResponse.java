package com.lifestack.auth.dto;

public record CsrfResponse(
        String token,
        String headerName
) {
}
