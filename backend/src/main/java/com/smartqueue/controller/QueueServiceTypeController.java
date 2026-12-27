package com.smartqueue.controller;

import com.smartqueue.config.RequireRole;
import com.smartqueue.dto.QueueServiceTypeRequest;
import com.smartqueue.dto.QueueServiceTypeResponse;
import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.Role;
import com.smartqueue.service.QueueServiceTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for managing queue service types/categories.
 */
@RestController
@RequestMapping("/api/services")
public class QueueServiceTypeController {

    private final QueueServiceTypeService serviceTypeService;

    public QueueServiceTypeController(QueueServiceTypeService serviceTypeService) {
        this.serviceTypeService = serviceTypeService;
    }

    /**
     * Admin-only: creates a new queue service category.
     */
    @RequireRole({Role.ADMIN})
    @PostMapping
    public ResponseEntity<QueueServiceTypeResponse> createService(@Valid @RequestBody QueueServiceTypeRequest request) {
        QueueServiceType entity = new QueueServiceType(
                request.getName(),
                request.getDescription(),
                request.getAverageServiceTime(),
                request.getActive() != null ? request.getActive() : true
        );
        QueueServiceType created = serviceTypeService.createService(entity);
        return new ResponseEntity<>(mapToResponse(created), HttpStatus.CREATED);
    }

    /**
     * Admin-only: updates an existing queue service.
     */
    @RequireRole({Role.ADMIN})
    @PutMapping("/{id}")
    public ResponseEntity<QueueServiceTypeResponse> updateService(
            @PathVariable Long id,
            @Valid @RequestBody QueueServiceTypeRequest request) {
        QueueServiceType updated = serviceTypeService.updateService(id, request);
        return ResponseEntity.ok(mapToResponse(updated));
    }

    /**
     * Admin-only: toggles whether a service is active or inactive.
     */
    @RequireRole({Role.ADMIN})
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<QueueServiceTypeResponse> toggleServiceStatus(@PathVariable Long id) {
        QueueServiceType updated = serviceTypeService.toggleServiceStatus(id);
        return ResponseEntity.ok(mapToResponse(updated));
    }

    /**
     * Public: retrieves all active queue services with live waiting counts.
     */
    @GetMapping
    public ResponseEntity<List<QueueServiceTypeResponse>> getActiveServices() {
        List<QueueServiceTypeResponse> responses = serviceTypeService.getAllActiveServices()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    /**
     * Admin-only: retrieves all queue services (both active and inactive).
     */
    @RequireRole({Role.ADMIN})
    @GetMapping("/all")
    public ResponseEntity<List<QueueServiceTypeResponse>> getAllServices() {
        List<QueueServiceTypeResponse> responses = serviceTypeService.getAllServices()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    /**
     * Public: retrieves details of a specific queue service by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<QueueServiceTypeResponse> getServiceById(@PathVariable Long id) {
        QueueServiceType service = serviceTypeService.getServiceById(id);
        return ResponseEntity.ok(mapToResponse(service));
    }

    private QueueServiceTypeResponse mapToResponse(QueueServiceType entity) {
        long waitingCount = serviceTypeService.getWaitingCount(entity.getId());
        return new QueueServiceTypeResponse(
                entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getAverageServiceTime(),
                entity.getActive(),
                entity.getCreatedAt(),
                waitingCount
        );
    }
}
