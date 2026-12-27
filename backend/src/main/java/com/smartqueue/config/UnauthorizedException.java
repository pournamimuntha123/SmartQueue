package com.smartqueue.config;

/**
 * Thrown when a request lacks valid authentication (HTTP 401).
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
