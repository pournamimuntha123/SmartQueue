package com.smartqueue.entity;

/**
 * Represents the current lifecycle status of a queue token.
 */
public enum TokenStatus {
    WAITING,
    CALLED,
    SERVED,
    CANCELLED
}

