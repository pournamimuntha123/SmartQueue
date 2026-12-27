package com.smartqueue.service;

import com.smartqueue.dto.AdminCreateUserRequest;
import com.smartqueue.dto.UserRegisterRequest;
import com.smartqueue.dto.UserResponse;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.User;
import com.smartqueue.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service class handling customer registration and user operations.
 */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor-based dependency injection
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Registers a new customer with a BCrypt-hashed password.
     *
     * @param request the registration request
     * @return UserResponse containing safe user details (no password)
     */
    @Transactional
    public UserResponse registerCustomer(UserRegisterRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Registration request must not be null.");
        }

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("A user with email '" + email + "' already exists.");
        }

        // Securely hash the password using BCrypt
        String hashedPassword = passwordEncoder.encode(request.getPassword());

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(hashedPassword);
        user.setRole(Role.CUSTOMER);

        User savedUser = userRepository.save(user);

        return new UserResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getCreatedAt()
        );
    }

    /**
     * Retrieves safe user details by ID.
     *
     * @param id user ID
     * @return UserResponse
     */
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("User ID must not be null.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + id));

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    /**
     * Registers a new customer and returns the persisted User entity (used for auto-login).
     */
    @Transactional
    public User registerCustomerEntity(UserRegisterRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Registration request must not be null.");
        }

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("A user with email '" + email + "' already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.CUSTOMER);

        return userRepository.save(user);
    }

    /**
     * Allows an Admin to create an account with an explicit role (CUSTOMER, STAFF, or ADMIN).
     */
    @Transactional
    public UserResponse createUserByAdmin(AdminCreateUserRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("User creation request must not be null.");
        }

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("A user with email '" + email + "' already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        return AuthService.toUserResponse(userRepository.save(user));
    }

    /**
     * Lists all users without exposing passwords.
     */
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(AuthService::toUserResponse)
                .collect(Collectors.toList());
    }
}

