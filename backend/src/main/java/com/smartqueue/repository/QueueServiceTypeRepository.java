package com.smartqueue.repository;

import com.smartqueue.entity.QueueServiceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for QueueServiceType entity database operations.
 */
@Repository
public interface QueueServiceTypeRepository extends JpaRepository<QueueServiceType, Long> {

    /**
     * Retrieves all service types that are currently active and available.
     *
     * @return list of active queue service types
     */
    List<QueueServiceType> findByActiveTrue();

    /**
     * Checks whether a service type with the given name already exists.
     *
     * @param name service name
     * @return true if a service with this name exists, false otherwise
     */
    boolean existsByName(String name);
}

