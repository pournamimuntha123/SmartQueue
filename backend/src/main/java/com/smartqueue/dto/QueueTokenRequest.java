package com.smartqueue.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request payload for generating a new queue token.
 */
public class QueueTokenRequest {

    // Optional: server always uses the authenticated customer's ID from the Bearer token
    private Long userId;

    @NotNull(message = "Service ID is required")
    private Long serviceId;

    public QueueTokenRequest() {
    }

    public QueueTokenRequest(Long userId, Long serviceId) {
        this.userId = userId;
        this.serviceId = serviceId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }
}

