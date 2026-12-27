package com.smartqueue.controller;

import com.smartqueue.config.AuthInterceptor;
import com.smartqueue.config.ForbiddenException;
import com.smartqueue.config.RequireRole;
import com.smartqueue.dto.QueueTokenRequest;
import com.smartqueue.dto.QueueTokenResponse;
import com.smartqueue.entity.QueueToken;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.User;
import com.smartqueue.service.QueueTokenService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * REST controller for customer token generation, status transitions, and queue tracking.
 */
@RestController
@RequestMapping("/api/tokens")
public class QueueTokenController {

    private final QueueTokenService tokenService;

    public QueueTokenController(QueueTokenService tokenService) {
        this.tokenService = tokenService;
    }

    /**
     * Generates a new queue token for the authenticated customer (or specified customer if Admin).
     */
    @RequireRole({Role.CUSTOMER, Role.ADMIN})
    @PostMapping
    public ResponseEntity<QueueTokenResponse> generateToken(
            @Valid @RequestBody QueueTokenRequest request,
            HttpServletRequest httpRequest) {
        User currentUser = AuthInterceptor.getCurrentUser(httpRequest);
        Long targetUserId = (currentUser.getRole() == Role.ADMIN && request.getUserId() != null)
                ? request.getUserId()
                : currentUser.getId();

        QueueToken token = tokenService.generateToken(targetUserId, request.getServiceId());
        return new ResponseEntity<>(mapToResponse(token), HttpStatus.CREATED);
    }

    /**
     * Retrieves all tokens belonging to the currently logged-in user (newest first).
     */
    @RequireRole
    @GetMapping("/my")
    public ResponseEntity<List<QueueTokenResponse>> getMyTokens(HttpServletRequest httpRequest) {
        User currentUser = AuthInterceptor.getCurrentUser(httpRequest);
        List<QueueTokenResponse> responses = tokenService.getTokensForUser(currentUser.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    /**
     * Staff/Admin only: retrieves all tokens currently in WAITING status for a specific service in FIFO order.
     */
    @RequireRole({Role.STAFF, Role.ADMIN})
    @GetMapping("/waiting/{serviceId}")
    public ResponseEntity<List<QueueTokenResponse>> getWaitingTokens(@PathVariable Long serviceId) {
        List<QueueToken> waitingTokens = tokenService.getWaitingTokens(serviceId);
        List<QueueTokenResponse> responses = new ArrayList<>(waitingTokens.size());
        for (int i = 0; i < waitingTokens.size(); i++) {
            responses.add(mapToResponse(waitingTokens.get(i), i + 1));
        }
        return ResponseEntity.ok(responses);
    }

    /**
     * Staff/Admin only: retrieves the currently CALLED token at a service counter, if any.
     */
    @RequireRole({Role.STAFF, Role.ADMIN})
    @GetMapping("/serving/{serviceId}")
    public ResponseEntity<QueueTokenResponse> getCurrentlyServing(@PathVariable Long serviceId) {
        Optional<QueueToken> serving = tokenService.getCurrentlyServing(serviceId);
        return serving.map(token -> ResponseEntity.ok(mapToResponse(token, 0)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    /**
     * Retrieves the current queue position and status for a given token (owner, Staff, or Admin).
     */
    @RequireRole
    @GetMapping("/{id}/position")
    public ResponseEntity<QueueTokenResponse> getQueuePosition(@PathVariable Long id, HttpServletRequest httpRequest) {
        QueueToken token = getAuthorizedToken(id, httpRequest);
        return ResponseEntity.ok(mapToResponse(token));
    }

    /**
     * Retrieves token details by token ID (owner, Staff, or Admin).
     */
    @RequireRole
    @GetMapping("/{id}")
    public ResponseEntity<QueueTokenResponse> getTokenById(@PathVariable Long id, HttpServletRequest httpRequest) {
        QueueToken token = getAuthorizedToken(id, httpRequest);
        return ResponseEntity.ok(mapToResponse(token));
    }

    /**
     * Staff/Admin only: calls the next customer in line for a service (WAITING -> CALLED).
     */
    @RequireRole({Role.STAFF, Role.ADMIN})
    @PostMapping("/call/{serviceId}")
    public ResponseEntity<QueueTokenResponse> callNextCustomer(@PathVariable Long serviceId) {
        QueueToken token = tokenService.callNextCustomer(serviceId);
        return ResponseEntity.ok(mapToResponse(token, 0));
    }

    /**
     * Staff/Admin only: marks a CALLED token as SERVED.
     */
    @RequireRole({Role.STAFF, Role.ADMIN})
    @PutMapping("/{id}/serve")
    public ResponseEntity<QueueTokenResponse> markAsServed(@PathVariable Long id) {
        QueueToken token = tokenService.markAsServed(id);
        return ResponseEntity.ok(mapToResponse(token, 0));
    }

    /**
     * Cancels a token: customers may cancel their own WAITING token; Staff/Admin may cancel WAITING or CALLED tokens.
     */
    @RequireRole
    @PutMapping("/{id}/cancel")
    public ResponseEntity<QueueTokenResponse> cancelToken(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        User currentUser = AuthInterceptor.getCurrentUser(httpRequest);
        QueueToken token = tokenService.cancelTokenForActor(id, currentUser);
        return ResponseEntity.ok(mapToResponse(token, 0));
    }

    private QueueToken getAuthorizedToken(Long tokenId, HttpServletRequest httpRequest) {
        User currentUser = AuthInterceptor.getCurrentUser(httpRequest);
        QueueToken token = tokenService.getTokenById(tokenId);
        boolean isStaffOrAdmin = currentUser.getRole() == Role.STAFF || currentUser.getRole() == Role.ADMIN;
        if (!isStaffOrAdmin && !token.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You can only view your own queue tokens.");
        }
        return token;
    }

    private QueueTokenResponse mapToResponse(QueueToken token) {
        int position = tokenService.calculateQueuePosition(token.getId());
        return mapToResponse(token, position);
    }

    private QueueTokenResponse mapToResponse(QueueToken token, int position) {
        return new QueueTokenResponse(
                token.getId(),
                token.getTokenNumber(),
                token.getUser() != null ? token.getUser().getId() : null,
                token.getUser() != null ? token.getUser().getFullName() : null,
                token.getService() != null ? token.getService().getId() : null,
                token.getService() != null ? token.getService().getName() : null,
                token.getStatus(),
                position,
                token.getCreatedAt(),
                token.getCalledAt(),
                token.getServedAt()
        );
    }
}
