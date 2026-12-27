package com.smartqueue.service;

import com.smartqueue.config.ForbiddenException;
import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.QueueToken;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.TokenStatus;
import com.smartqueue.entity.User;
import com.smartqueue.repository.QueueServiceTypeRepository;
import com.smartqueue.repository.QueueTokenRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service class handling business logic for queue token management and customer flow.
 */
@Service
public class QueueTokenService {

    private final QueueTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final QueueServiceTypeRepository serviceTypeRepository;

    // Constructor-based dependency injection
    public QueueTokenService(QueueTokenRepository tokenRepository,
                             UserRepository userRepository,
                             QueueServiceTypeRepository serviceTypeRepository) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.serviceTypeRepository = serviceTypeRepository;
    }

    /**
     * Generates a new sequential queue token (e.g., Q001, Q002) for a customer requesting a service.
     *
     * @param userId the ID of the customer requesting the token
     * @param serviceId the ID of the service requested
     * @return the newly created and saved QueueToken
     */
    @Transactional
    public QueueToken generateToken(Long userId, Long serviceId) {
        if (userId == null) {
            throw new IllegalArgumentException("User ID must not be null.");
        }
        if (serviceId == null) {
            throw new IllegalArgumentException("Service ID must not be null.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found with ID: " + userId));

        QueueServiceType service = serviceTypeRepository.findById(serviceId)
                .orElseThrow(() -> new IllegalArgumentException("Queue service not found with ID: " + serviceId));

        if (!Boolean.TRUE.equals(service.getActive())) {
            throw new IllegalStateException("Queue service '" + service.getName() + "' is currently inactive.");
        }

        // Prevent duplicate active token for the same customer in the same service
        boolean hasActiveToken = tokenRepository.existsByUserIdAndServiceIdAndStatusIn(
                userId, serviceId, List.of(TokenStatus.WAITING, TokenStatus.CALLED)
        );
        if (hasActiveToken) {
            throw new IllegalStateException("You already have an active token for '" + service.getName() + "'.");
        }

        // Generate next sequential token number for this service (e.g., Q001, Q002, ...)
        long existingCount = tokenRepository.countByServiceId(serviceId);
        String tokenNumber = String.format("Q%03d", existingCount + 1);

        QueueToken newToken = new QueueToken(tokenNumber, user, service, TokenStatus.WAITING);
        return tokenRepository.save(newToken);
    }

    /**
     * Retrieves all tokens currently in WAITING status for a specific service in FIFO order.
     *
     * @param serviceId the service ID
     * @return list of waiting tokens ordered oldest first
     */
    @Transactional(readOnly = true)
    public List<QueueToken> getWaitingTokens(Long serviceId) {
        validateServiceExists(serviceId);
        return tokenRepository.findByServiceIdAndStatusOrderByCreatedAtAscIdAsc(serviceId, TokenStatus.WAITING);
    }

    /**
     * Retrieves the next token in line (oldest waiting token) for a specific service.
     *
     * @param serviceId the service ID
     * @return Optional containing the next QueueToken, or empty if no customers are waiting
     */
    @Transactional(readOnly = true)
    public Optional<QueueToken> getNextWaitingToken(Long serviceId) {
        validateServiceExists(serviceId);
        return tokenRepository.findFirstByServiceIdAndStatusOrderByCreatedAtAscIdAsc(serviceId, TokenStatus.WAITING);
    }

    /**
     * Calls the next waiting customer for a service, updating their status to CALLED and recording the timestamp.
     * Prevents calling another customer while one is already CALLED at the same counter.
     *
     * @param serviceId the service ID
     * @return the updated QueueToken with CALLED status
     */
    @Transactional
    public QueueToken callNextCustomer(Long serviceId) {
        validateServiceExists(serviceId);

        Optional<QueueToken> alreadyCalled = tokenRepository
                .findFirstByServiceIdAndStatusOrderByCreatedAtAscIdAsc(serviceId, TokenStatus.CALLED);
        if (alreadyCalled.isPresent()) {
            throw new IllegalStateException("Token " + alreadyCalled.get().getTokenNumber()
                    + " is currently CALLED at this counter. Please mark it as Served or No-Show before calling the next customer.");
        }

        QueueToken nextToken = tokenRepository
                .findFirstByServiceIdAndStatusOrderByCreatedAtAscIdAsc(serviceId, TokenStatus.WAITING)
                .orElseThrow(() -> new IllegalStateException("No waiting customers in queue for service ID: " + serviceId));

        nextToken.setStatus(TokenStatus.CALLED);
        nextToken.setCalledAt(LocalDateTime.now());
        return tokenRepository.save(nextToken);
    }

    /**
     * Retrieves the token currently in CALLED status for a service, if any.
     */
    @Transactional(readOnly = true)
    public Optional<QueueToken> getCurrentlyServing(Long serviceId) {
        validateServiceExists(serviceId);
        return tokenRepository.findFirstByServiceIdAndStatusOrderByCreatedAtAscIdAsc(serviceId, TokenStatus.CALLED);
    }

    /**
     * Retrieves all tokens belonging to a user (newest first).
     */
    @Transactional(readOnly = true)
    public List<QueueToken> getTokensForUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("User ID must not be null.");
        }
        return tokenRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId);
    }

    /**
     * Marks an in-progress (CALLED) token as SERVED and records the completion timestamp.
     *
     * @param tokenId the ID of the token to complete
     * @return the updated QueueToken with SERVED status
     */
    @Transactional
    public QueueToken markAsServed(Long tokenId) {
        if (tokenId == null) {
            throw new IllegalArgumentException("Token ID must not be null.");
        }

        QueueToken token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new IllegalArgumentException("Queue token not found with ID: " + tokenId));

        if (token.getStatus() != TokenStatus.CALLED) {
            throw new IllegalStateException("Cannot mark token as served: Token is currently in "
                    + token.getStatus() + " status, but must be CALLED.");
        }

        token.setStatus(TokenStatus.SERVED);
        token.setServedAt(LocalDateTime.now());
        return tokenRepository.save(token);
    }

    /**
     * Allows a customer to cancel their token if it is still in WAITING status.
     *
     * @param tokenId the ID of the token to cancel
     * @param userId the ID of the requesting customer (for ownership verification)
     * @return the updated QueueToken with CANCELLED status
     */
    @Transactional
    public QueueToken cancelToken(Long tokenId, Long userId) {
        if (tokenId == null) {
            throw new IllegalArgumentException("Token ID must not be null.");
        }

        QueueToken token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new IllegalArgumentException("Queue token not found with ID: " + tokenId));

        if (userId != null && !token.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Unauthorized: Customer does not own token with ID: " + tokenId);
        }

        if (token.getStatus() != TokenStatus.WAITING) {
            throw new IllegalStateException("Cannot cancel token: Token is currently in "
                    + token.getStatus() + " status. Only WAITING tokens can be cancelled.");
        }

        token.setStatus(TokenStatus.CANCELLED);
        return tokenRepository.save(token);
    }

    /**
     * Allows a customer to cancel their own WAITING token, or staff/admin to cancel WAITING/CALLED tokens.
     */
    @Transactional
    public QueueToken cancelTokenForActor(Long tokenId, User actor) {
        if (tokenId == null) {
            throw new IllegalArgumentException("Token ID must not be null.");
        }

        QueueToken token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new IllegalArgumentException("Queue token not found with ID: " + tokenId));

        boolean isStaffOrAdmin = actor.getRole() == Role.STAFF || actor.getRole() == Role.ADMIN;
        if (!isStaffOrAdmin && !token.getUser().getId().equals(actor.getId())) {
            throw new ForbiddenException("You can only cancel your own queue tokens.");
        }

        if (isStaffOrAdmin) {
            if (token.getStatus() != TokenStatus.WAITING && token.getStatus() != TokenStatus.CALLED) {
                throw new IllegalStateException("Cannot cancel token: Token is currently in "
                        + token.getStatus() + " status.");
            }
        } else {
            if (token.getStatus() != TokenStatus.WAITING) {
                throw new IllegalStateException("Cannot cancel token: Token is currently in "
                        + token.getStatus() + " status. Only WAITING tokens can be cancelled by customers.");
            }
        }

        token.setStatus(TokenStatus.CANCELLED);
        return tokenRepository.save(token);
    }

    /**
     * Convenience overload to cancel a token by ID directly.
     */
    @Transactional
    public QueueToken cancelToken(Long tokenId) {
        return cancelToken(tokenId, null);
    }

    /**
     * Calculates a customer's current 1-based position in the waiting line.
     *
     * @param tokenId the token ID
     * @return 1-based queue position (1 = next in line), or 0 if the token is not waiting
     */
    @Transactional(readOnly = true)
    public int calculateQueuePosition(Long tokenId) {
        if (tokenId == null) {
            throw new IllegalArgumentException("Token ID must not be null.");
        }

        QueueToken targetToken = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new IllegalArgumentException("Queue token not found with ID: " + tokenId));

        if (targetToken.getStatus() != TokenStatus.WAITING) {
            return 0; // Not currently waiting in line
        }

        List<QueueToken> waitingTokens = tokenRepository.findByServiceIdAndStatusOrderByCreatedAtAscIdAsc(
                targetToken.getService().getId(), TokenStatus.WAITING
        );

        for (int i = 0; i < waitingTokens.size(); i++) {
            if (waitingTokens.get(i).getId().equals(tokenId)) {
                return i + 1; // 1-based position
            }
        }

        return 0;
    }

    /**
     * Retrieves a token by its ID.
     *
     * @param tokenId token ID
     * @return QueueToken entity
     */
    @Transactional(readOnly = true)
    public QueueToken getTokenById(Long tokenId) {
        if (tokenId == null) {
            throw new IllegalArgumentException("Token ID must not be null.");
        }
        return tokenRepository.findById(tokenId)
                .orElseThrow(() -> new IllegalArgumentException("Queue token not found with ID: " + tokenId));
    }

    /**
     * Helper method to verify a service exists.
     */
    private void validateServiceExists(Long serviceId) {
        if (serviceId == null) {
            throw new IllegalArgumentException("Service ID must not be null.");
        }
        if (!serviceTypeRepository.existsById(serviceId)) {
            throw new IllegalArgumentException("Queue service not found with ID: " + serviceId);
        }
    }
}

