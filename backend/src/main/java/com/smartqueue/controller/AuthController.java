package com.smartqueue.controller;

import com.smartqueue.config.AuthInterceptor;
import com.smartqueue.config.RequireRole;
import com.smartqueue.dto.AuthResponse;
import com.smartqueue.dto.LoginRequest;
import com.smartqueue.dto.UserRegisterRequest;
import com.smartqueue.dto.UserResponse;
import com.smartqueue.entity.User;
import com.smartqueue.service.AuthService;
import com.smartqueue.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for authentication (login, registration with session, current user, logout).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    public AuthController(AuthService authService, UserService userService) {
        this.authService = authService;
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        User savedUser = userService.registerCustomerEntity(request);
        AuthResponse response = authService.createSessionForUser(savedUser);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @RequireRole
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(HttpServletRequest request) {
        User currentUser = AuthInterceptor.getCurrentUser(request);
        return ResponseEntity.ok(AuthService.toUserResponse(currentUser));
    }

    @RequireRole
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        String token = AuthInterceptor.getCurrentToken(request);
        authService.logout(token);
        return ResponseEntity.noContent().build();
    }
}
