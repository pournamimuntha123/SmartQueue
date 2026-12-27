package com.smartqueue.service;

import com.smartqueue.config.UnauthorizedException;
import com.smartqueue.dto.AuthResponse;
import com.smartqueue.dto.LoginRequest;
import com.smartqueue.dto.UserResponse;
import com.smartqueue.entity.AuthSession;
import com.smartqueue.entity.User;
import com.smartqueue.repository.AuthSessionRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

/**
 * Handles password verification, session token creation, lookup, and logout.
 */
@Service
public class AuthService {

    private static final int SESSION_HOURS = 24;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final AuthSessionRepository sessionRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       AuthSessionRepository sessionRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Authenticates a user using email and BCrypt-verified password and returns a session token.
     */
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password.");
        }

        return createSessionForUser(user);
    }

    /**
     * Creates and persists a fresh Bearer token session for a user.
     */
    @Transactional
    public AuthResponse createSessionForUser(User user) {
        // Opportunistically clean up expired sessions
        sessionRepository.deleteByExpiresAtBefore(LocalDateTime.now());

        String token = generateSecureToken();
        AuthSession session = new AuthSession(token, user, LocalDateTime.now().plusHours(SESSION_HOURS));
        sessionRepository.save(session);

        return new AuthResponse(token, toUserResponse(user));
    }

    /**
     * Resolves a Bearer token to its active User, or empty if missing/invalid/expired.
     */
    @Transactional(readOnly = true)
    public Optional<User> getUserByToken(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        return sessionRepository.findByToken(token.trim())
                .filter(session -> !session.isExpired())
                .map(AuthSession::getUser);
    }

    /**
     * Invalidates the given session token on logout.
     */
    @Transactional
    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            sessionRepository.deleteByToken(token.trim());
        }
    }

    public static UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    private String generateSecureToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
