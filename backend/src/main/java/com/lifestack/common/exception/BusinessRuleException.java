package com.lifestack.common.exception;

/**
 * Thrown when an operation violates domain or validation rules.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
