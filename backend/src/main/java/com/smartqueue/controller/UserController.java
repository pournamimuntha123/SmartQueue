package com.smartqueue.controller;

import com.smartqueue.config.AuthInterceptor;
import com.smartqueue.config.ForbiddenException;
import com.smartqueue.config.RequireRole;
import com.smartqueue.dto.UserRegisterRequest;
import com.smartqueue.dto.UserResponse;
import com.smartqueue.entity.Role;
import com.smartqueue.entity.User;
import com.smartqueue.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for customer registration and user profile retrieval.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Public endpoint: registers a new customer account (always Role.CUSTOMER).
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerCustomer(@Valid @RequestBody UserRegisterRequest request) {
        UserResponse response = userService.registerCustomer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Retrieves safe user profile information.
     * Customers may only view their own profile; Staff and Admin may view any profile.
     */
    @RequireRole
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id, HttpServletRequest request) {
        User currentUser = AuthInterceptor.getCurrentUser(request);
        if (currentUser.getRole() == Role.CUSTOMER && !currentUser.getId().equals(id)) {
            throw new ForbiddenException("You can only view your own profile.");
        }
        return ResponseEntity.ok(userService.getUserById(id));
    }
}
