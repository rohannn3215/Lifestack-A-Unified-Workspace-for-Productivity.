package com.lifestack.common;

import java.time.Instant;
import java.util.Map;

/**
 * Standard error payload returned by {@link com.lifestack.common.exception.GlobalExceptionHandler}.
 */
public record ApiError(
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors,
        Instant timestamp
) {
    public static ApiError of(int status, String error, String message, String path) {
        return new ApiError(status, error, message, path, null, Instant.now());
    }

    public static ApiError validation(String message, String path, Map<String, String> fieldErrors) {
        return new ApiError(400, "Bad Request", message, path, fieldErrors, Instant.now());
    }
}
