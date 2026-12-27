package com.smartqueue.config;

import com.smartqueue.entity.QueueServiceType;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.User;
import com.smartqueue.repository.QueueServiceTypeRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds default demo accounts (ADMIN, STAFF, CUSTOMER) and starter services
 * on first startup without overwriting existing data.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final QueueServiceTypeRepository serviceTypeRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           QueueServiceTypeRepository serviceTypeRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUserIfMissing("System Admin", "admin@smartqueue.local", "admin123", Role.ADMIN);
        seedUserIfMissing("Counter Staff", "staff@smartqueue.local", "staff123", Role.STAFF);
        seedUserIfMissing("Demo Customer", "customer@smartqueue.local", "customer123", Role.CUSTOMER);

        if (serviceTypeRepository.count() == 0) {
            serviceTypeRepository.save(new QueueServiceType(
                    "General Inquiry",
                    "Information desk, guidance, and general assistance.",
                    5,
                    true
            ));
            serviceTypeRepository.save(new QueueServiceType(
                    "Cashier Counter",
                    "Payments, billing, deposits, and receipts.",
                    4,
                    true
            ));
            serviceTypeRepository.save(new QueueServiceType(
                    "Account Services",
                    "New accounts, profile updates, and document verification.",
                    10,
                    true
            ));
        }
    }

    private void seedUserIfMissing(String fullName, String email, String rawPassword, Role role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User(fullName, email, passwordEncoder.encode(rawPassword), role);
            userRepository.save(user);
        }
    }
}
