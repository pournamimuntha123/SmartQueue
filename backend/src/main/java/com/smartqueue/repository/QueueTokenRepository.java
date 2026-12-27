package com.smartqueue.repository;

import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.QueueToken;
import com.smartqueue.entity.TokenStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for QueueToken entity database operations.
 */
@Repository
public interface QueueTokenRepository extends JpaRepository<QueueToken, Long> {

    /**
     * Finds all tokens for a given service matching a specific status.
     *
     * @param service queue service type
     * @param status token status (e.g., WAITING, CALLED)
     * @return list of matching queue tokens
     */
    List<QueueToken> findByServiceAndStatus(QueueServiceType service, TokenStatus status);

    /**
     * Finds all tokens for a given service ID matching a specific status.
     *
     * @param serviceId ID of the queue service type
     * @param status token status
     * @return list of matching queue tokens
     */
    List<QueueToken> findByServiceIdAndStatus(Long serviceId, TokenStatus status);

    /**
     * Finds all tokens for a given service ID matching a specific status, ordered FIFO (oldest first).
     *
     * @param serviceId ID of the queue service type
     * @param status token status
     * @return list of matching queue tokens in FIFO order
     */
    List<QueueToken> findByServiceIdAndStatusOrderByCreatedAtAscIdAsc(Long serviceId, TokenStatus status);

    /**
     * Finds the oldest waiting token for a given service (first come, first served).
     *
     * @param service queue service type
     * @param status token status (typically TokenStatus.WAITING)
     * @return Optional containing the next token to be called, or empty if queue is empty
     */
    Optional<QueueToken> findFirstByServiceAndStatusOrderByCreatedAtAsc(QueueServiceType service, TokenStatus status);

    /**
     * Finds the oldest waiting token for a given service ID (first come, first served).
     *
     * @param serviceId ID of the queue service type
     * @param status token status
     * @return Optional containing the next token to be called, or empty if queue is empty
     */
    Optional<QueueToken> findFirstByServiceIdAndStatusOrderByCreatedAtAsc(Long serviceId, TokenStatus status);

    /**
     * Finds the oldest waiting token for a given service ID with deterministic ID tie-breaking.
     *
     * @param serviceId ID of the queue service type
     * @param status token status
     * @return Optional containing the next token to be called, or empty if queue is empty
     */
    Optional<QueueToken> findFirstByServiceIdAndStatusOrderByCreatedAtAscIdAsc(Long serviceId, TokenStatus status);

    /**
     * Counts all tokens generated for a given service ID across all statuses.
     *
     * @param serviceId ID of the queue service type
     * @return total count of tokens for this service
     */
    long countByServiceId(Long serviceId);

    /**
     * Finds all tokens belonging to a specific user, newest first.
     */
    List<QueueToken> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    /**
     * Checks if a user already has an active token (e.g., WAITING or CALLED) for a service.
     */
    boolean existsByUserIdAndServiceIdAndStatusIn(Long userId, Long serviceId, List<TokenStatus> statuses);

    /**
     * Counts all tokens matching a given status across all services.
     */
    long countByStatus(TokenStatus status);

    /**
     * Counts how many tokens currently match the given service and status (e.g., number of waiting customers).
     *
     * @param service queue service type
     * @param status token status
     * @return count of matching tokens
     */
    long countByServiceAndStatus(QueueServiceType service, TokenStatus status);

    /**
     * Counts how many tokens currently match the given service ID and status.
     *
     * @param serviceId ID of the queue service type
     * @param status token status
     * @return count of matching tokens
     */
    long countByServiceIdAndStatus(Long serviceId, TokenStatus status);
}

