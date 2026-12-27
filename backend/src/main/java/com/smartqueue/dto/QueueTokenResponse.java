package com.smartqueue.dto;

import com.smartqueue.entity.TokenStatus;

import java.time.LocalDateTime;

/**
 * Response payload representing a queue token with customer and service details.
 */
public class QueueTokenResponse {

    private Long id;
    private String tokenNumber;
    private Long userId;
    private String userName;
    private Long serviceId;
    private String serviceName;
    private TokenStatus status;
    private Integer queuePosition;
    private LocalDateTime createdAt;
    private LocalDateTime calledAt;
    private LocalDateTime servedAt;

    public QueueTokenResponse() {
    }

    public QueueTokenResponse(Long id, String tokenNumber, Long userId, String userName,
                              Long serviceId, String serviceName, TokenStatus status,
                              Integer queuePosition, LocalDateTime createdAt,
                              LocalDateTime calledAt, LocalDateTime servedAt) {
        this.id = id;
        this.tokenNumber = tokenNumber;
        this.userId = userId;
        this.userName = userName;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.status = status;
        this.queuePosition = queuePosition;
        this.createdAt = createdAt;
        this.calledAt = calledAt;
        this.servedAt = servedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTokenNumber() {
        return tokenNumber;
    }

    public void setTokenNumber(String tokenNumber) {
        this.tokenNumber = tokenNumber;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public void setServiceName(String serviceName) {
        this.serviceName = serviceName;
    }

    public TokenStatus getStatus() {
        return status;
    }

    public void setStatus(TokenStatus status) {
        this.status = status;
    }

    public Integer getQueuePosition() {
        return queuePosition;
    }

    public void setQueuePosition(Integer queuePosition) {
        this.queuePosition = queuePosition;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCalledAt() {
        return calledAt;
    }

    public void setCalledAt(LocalDateTime calledAt) {
        this.calledAt = calledAt;
    }

    public LocalDateTime getServedAt() {
        return servedAt;
    }

    public void setServedAt(LocalDateTime servedAt) {
        this.servedAt = servedAt;
    }
}

