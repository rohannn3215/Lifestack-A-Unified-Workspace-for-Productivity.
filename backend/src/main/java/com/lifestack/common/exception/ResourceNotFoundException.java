package com.lifestack.common.exception;

/**
 * Thrown when a requested domain entity does not exist or is not owned by the current user.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
