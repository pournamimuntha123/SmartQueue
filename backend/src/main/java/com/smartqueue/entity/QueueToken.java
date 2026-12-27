package com.smartqueue.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

/**
 * Represents a queue token issued to a customer for a specific service in the SmartQueue system.
 */
@Entity
@Table(name = "queue_tokens")
public class QueueToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Token number is required")
    @Size(max = 20, message = "Token number cannot exceed 20 characters")
    @Column(name = "token_number", nullable = false, length = 20)
    private String tokenNumber;

    @NotNull(message = "Customer is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull(message = "Service is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    private QueueServiceType service;

    @NotNull(message = "Token status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TokenStatus status = TokenStatus.WAITING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "called_at")
    private LocalDateTime calledAt;

    @Column(name = "served_at")
    private LocalDateTime servedAt;

    // Default no-argument constructor required by JPA
    public QueueToken() {
    }

    // Parameterized constructor for creating a new token
    public QueueToken(String tokenNumber, User user, QueueServiceType service) {
        this.tokenNumber = tokenNumber;
        this.user = user;
        this.service = service;
        this.status = TokenStatus.WAITING;
    }

    // Parameterized constructor with status
    public QueueToken(String tokenNumber, User user, QueueServiceType service, TokenStatus status) {
        this.tokenNumber = tokenNumber;
        this.user = user;
        this.service = service;
        this.status = status != null ? status : TokenStatus.WAITING;
    }

    // Full constructor including all timestamps and id
    public QueueToken(Long id, String tokenNumber, User user, QueueServiceType service, TokenStatus status,
                      LocalDateTime createdAt, LocalDateTime calledAt, LocalDateTime servedAt) {
        this.id = id;
        this.tokenNumber = tokenNumber;
        this.user = user;
        this.service = service;
        this.status = status != null ? status : TokenStatus.WAITING;
        this.createdAt = createdAt;
        this.calledAt = calledAt;
        this.servedAt = servedAt;
    }

    /**
     * Automatically sets createdAt and ensures default status before saving to the database.
     */
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = TokenStatus.WAITING;
        }
    }

    // Getters and Setters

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

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public QueueServiceType getService() {
        return service;
    }

    public void setService(QueueServiceType service) {
        this.service = service;
    }

    public TokenStatus getStatus() {
        return status;
    }

    public void setStatus(TokenStatus status) {
        this.status = status;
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

