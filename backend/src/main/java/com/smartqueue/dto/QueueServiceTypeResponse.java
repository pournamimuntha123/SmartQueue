package com.smartqueue.dto;

import java.time.LocalDateTime;

/**
 * Response payload representing a queue service.
 */
public class QueueServiceTypeResponse {

    private Long id;
    private String name;
    private String description;
    private Integer averageServiceTime;
    private Boolean active;
    private LocalDateTime createdAt;
    private long waitingCount;

    public QueueServiceTypeResponse() {
    }

    public QueueServiceTypeResponse(Long id, String name, String description,
                                    Integer averageServiceTime, Boolean active,
                                    LocalDateTime createdAt) {
        this(id, name, description, averageServiceTime, active, createdAt, 0L);
    }

    public QueueServiceTypeResponse(Long id, String name, String description,
                                    Integer averageServiceTime, Boolean active,
                                    LocalDateTime createdAt, long waitingCount) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.averageServiceTime = averageServiceTime;
        this.active = active;
        this.createdAt = createdAt;
        this.waitingCount = waitingCount;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getAverageServiceTime() {
        return averageServiceTime;
    }

    public void setAverageServiceTime(Integer averageServiceTime) {
        this.averageServiceTime = averageServiceTime;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public long getWaitingCount() {
        return waitingCount;
    }

    public void setWaitingCount(long waitingCount) {
        this.waitingCount = waitingCount;
    }
}

