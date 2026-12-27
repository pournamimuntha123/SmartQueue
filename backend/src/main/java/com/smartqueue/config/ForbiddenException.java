package com.smartqueue.config;

/**
 * Thrown when an authenticated user lacks the required role or ownership (HTTP 403).
 */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
