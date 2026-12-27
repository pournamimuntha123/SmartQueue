package com.smartqueue.service;

import com.smartqueue.dto.QueueServiceTypeRequest;
import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.TokenStatus;
import com.smartqueue.repository.QueueServiceTypeRepository;
import com.smartqueue.repository.QueueTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service class handling business logic for queue service categories.
 */
@Service
public class QueueServiceTypeService {

    private final QueueServiceTypeRepository serviceTypeRepository;
    private final QueueTokenRepository tokenRepository;

    // Constructor-based dependency injection
    public QueueServiceTypeService(QueueServiceTypeRepository serviceTypeRepository,
                                   QueueTokenRepository tokenRepository) {
        this.serviceTypeRepository = serviceTypeRepository;
        this.tokenRepository = tokenRepository;
    }

    /**
     * Creates a new queue service after verifying the name is unique.
     *
     * @param service the queue service to create
     * @return the saved QueueServiceType
     */
    @Transactional
    public QueueServiceType createService(QueueServiceType service) {
        if (service == null) {
            throw new IllegalArgumentException("Service data must not be null.");
        }
        if (service.getName() == null || service.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Service name is required.");
        }
        if (serviceTypeRepository.existsByName(service.getName().trim())) {
            throw new IllegalArgumentException("A queue service with name '" + service.getName().trim() + "' already exists.");
        }

        service.setName(service.getName().trim());
        return serviceTypeRepository.save(service);
    }

    /**
     * Retrieves all service types that are currently active and open for queueing.
     *
     * @return list of active QueueServiceType entities
     */
    @Transactional(readOnly = true)
    public List<QueueServiceType> getAllActiveServices() {
        return serviceTypeRepository.findByActiveTrue();
    }

    /**
     * Retrieves a service type by its unique identifier.
     *
     * @param id the service ID
     * @return the QueueServiceType entity
     */
    @Transactional(readOnly = true)
    public QueueServiceType getServiceById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("Service ID must not be null.");
        }
        return serviceTypeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Queue service not found with ID: " + id));
    }

    /**
     * Retrieves all service types (active and inactive).
     *
     * @return list of all QueueServiceType entities
     */
    @Transactional(readOnly = true)
    public List<QueueServiceType> getAllServices() {
        return serviceTypeRepository.findAll();
    }

    /**
     * Updates an existing queue service's details.
     */
    @Transactional
    public QueueServiceType updateService(Long id, QueueServiceTypeRequest request) {
        QueueServiceType existing = getServiceById(id);
        String trimmedName = request.getName().trim();

        if (!existing.getName().equalsIgnoreCase(trimmedName) && serviceTypeRepository.existsByName(trimmedName)) {
            throw new IllegalArgumentException("A queue service with name '" + trimmedName + "' already exists.");
        }

        existing.setName(trimmedName);
        existing.setDescription(request.getDescription());
        existing.setAverageServiceTime(request.getAverageServiceTime());
        if (request.getActive() != null) {
            existing.setActive(request.getActive());
        }
        return serviceTypeRepository.save(existing);
    }

    /**
     * Toggles whether a service is active or inactive.
     */
    @Transactional
    public QueueServiceType toggleServiceStatus(Long id) {
        QueueServiceType existing = getServiceById(id);
        existing.setActive(!Boolean.TRUE.equals(existing.getActive()));
        return serviceTypeRepository.save(existing);
    }

    /**
     * Counts currently WAITING tokens for a given service.
     */
    @Transactional(readOnly = true)
    public long getWaitingCount(Long serviceId) {
        return tokenRepository.countByServiceIdAndStatus(serviceId, TokenStatus.WAITING);
    }
}

