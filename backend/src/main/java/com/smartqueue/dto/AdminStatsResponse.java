package com.smartqueue.dto;

import java.util.List;

/**
 * System-wide queue statistics returned to Admin Dashboard.
 */
public class AdminStatsResponse {

    private long totalServices;
    private long activeServices;
    private long totalCustomers;
    private long totalStaff;
    private long totalWaiting;
    private long totalCalled;
    private long totalServed;
    private long totalCancelled;
    private long averageServiceTimeMinutes;
    private List<ServiceStatsItem> services;

    public AdminStatsResponse() {
    }

    public AdminStatsResponse(long totalServices, long activeServices, long totalCustomers, long totalStaff,
                              long totalWaiting, long totalCalled, long totalServed, long totalCancelled,
                              long averageServiceTimeMinutes, List<ServiceStatsItem> services) {
        this.totalServices = totalServices;
        this.activeServices = activeServices;
        this.totalCustomers = totalCustomers;
        this.totalStaff = totalStaff;
        this.totalWaiting = totalWaiting;
        this.totalCalled = totalCalled;
        this.totalServed = totalServed;
        this.totalCancelled = totalCancelled;
        this.averageServiceTimeMinutes = averageServiceTimeMinutes;
        this.services = services;
    }

    public long getTotalServices() {
        return totalServices;
    }

    public long getActiveServices() {
        return activeServices;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public long getTotalStaff() {
        return totalStaff;
    }

    public long getTotalWaiting() {
        return totalWaiting;
    }

    public long getTotalCalled() {
        return totalCalled;
    }

    public long getTotalServed() {
        return totalServed;
    }

    public long getTotalCancelled() {
        return totalCancelled;
    }

    public long getAverageServiceTimeMinutes() {
        return averageServiceTimeMinutes;
    }

    public List<ServiceStatsItem> getServices() {
        return services;
    }

    public static class ServiceStatsItem {
        private Long id;
        private String name;
        private String description;
        private Integer averageServiceTime;
        private Boolean active;
        private long waitingCount;
        private long calledCount;
        private long servedCount;
        private long cancelledCount;
        private long estimatedWaitMinutes;

        public ServiceStatsItem(Long id, String name, String description, Integer averageServiceTime,
                                Boolean active, long waitingCount, long calledCount,
                                long servedCount, long cancelledCount, long estimatedWaitMinutes) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.averageServiceTime = averageServiceTime;
            this.active = active;
            this.waitingCount = waitingCount;
            this.calledCount = calledCount;
            this.servedCount = servedCount;
            this.cancelledCount = cancelledCount;
            this.estimatedWaitMinutes = estimatedWaitMinutes;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getDescription() {
            return description;
        }

        public Integer getAverageServiceTime() {
            return averageServiceTime;
        }

        public Boolean getActive() {
            return active;
        }

        public long getWaitingCount() {
            return waitingCount;
        }

        public long getCalledCount() {
            return calledCount;
        }

        public long getServedCount() {
            return servedCount;
        }

        public long getCancelledCount() {
            return cancelledCount;
        }

        public long getEstimatedWaitMinutes() {
            return estimatedWaitMinutes;
        }
    }
}
