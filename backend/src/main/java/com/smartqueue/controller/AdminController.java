package com.smartqueue.controller;

import com.smartqueue.config.RequireRole;
import com.smartqueue.dto.AdminCreateUserRequest;
import com.smartqueue.dto.AdminStatsResponse;
import com.smartqueue.dto.AdminStatsResponse.ServiceStatsItem;
import com.smartqueue.dto.UserResponse;
import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.TokenStatus;
import com.smartqueue.repository.QueueServiceTypeRepository;
import com.smartqueue.repository.QueueTokenRepository;
import com.smartqueue.repository.UserRepository;
import com.smartqueue.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Admin-only REST controller for live queue statistics and user/staff management.
 */
@RestController
@RequestMapping("/api/admin")
@RequireRole({Role.ADMIN})
public class AdminController {

    private final QueueServiceTypeRepository serviceTypeRepository;
    private final QueueTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public AdminController(QueueServiceTypeRepository serviceTypeRepository,
                           QueueTokenRepository tokenRepository,
                           UserRepository userRepository,
                           UserService userService) {
        this.serviceTypeRepository = serviceTypeRepository;
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getSystemStats() {
        List<QueueServiceType> allServices = serviceTypeRepository.findAll();

        long activeServices = allServices.stream()
                .filter(s -> Boolean.TRUE.equals(s.getActive()))
                .count();

        long totalWaiting = tokenRepository.countByStatus(TokenStatus.WAITING);
        long totalCalled = tokenRepository.countByStatus(TokenStatus.CALLED);
        long totalServed = tokenRepository.countByStatus(TokenStatus.SERVED);
        long totalCancelled = tokenRepository.countByStatus(TokenStatus.CANCELLED);

        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        long totalStaff = userRepository.countByRole(Role.STAFF);

        long avgTimeAll = allServices.isEmpty() ? 0 : Math.round(
                allServices.stream()
                        .mapToInt(s -> s.getAverageServiceTime() != null ? s.getAverageServiceTime() : 0)
                        .average()
                        .orElse(0)
        );

        List<ServiceStatsItem> serviceItems = allServices.stream().map(svc -> {
            long waiting = tokenRepository.countByServiceIdAndStatus(svc.getId(), TokenStatus.WAITING);
            long called = tokenRepository.countByServiceIdAndStatus(svc.getId(), TokenStatus.CALLED);
            long served = tokenRepository.countByServiceIdAndStatus(svc.getId(), TokenStatus.SERVED);
            long cancelled = tokenRepository.countByServiceIdAndStatus(svc.getId(), TokenStatus.CANCELLED);
            int avg = svc.getAverageServiceTime() != null ? svc.getAverageServiceTime() : 0;

            return new ServiceStatsItem(
                    svc.getId(),
                    svc.getName(),
                    svc.getDescription(),
                    svc.getAverageServiceTime(),
                    svc.getActive(),
                    waiting,
                    called,
                    served,
                    cancelled,
                    waiting * avg
            );
        }).collect(Collectors.toList());

        AdminStatsResponse response = new AdminStatsResponse(
                allServices.size(),
                activeServices,
                totalCustomers,
                totalStaff,
                totalWaiting,
                totalCalled,
                totalServed,
                totalCancelled,
                avgTimeAll,
                serviceItems
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PostMapping("/users")
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody AdminCreateUserRequest request) {
        UserResponse created = userService.createUserByAdmin(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }
}
