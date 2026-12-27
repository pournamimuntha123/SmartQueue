package com.smartqueue.config;

import com.smartqueue.entity.Role;
import com.smartqueue.entity.User;
import com.smartqueue.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Arrays;

/**
 * Intercepts requests to controller methods annotated with @RequireRole,
 * enforcing Bearer token authentication and role-based authorization.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    public static final String CURRENT_USER_ATTR = "smartqueue.currentUser";
    public static final String CURRENT_TOKEN_ATTR = "smartqueue.currentToken";

    private final AuthService authService;

    public AuthInterceptor(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        // Allow CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        // Always try to attach current user if a valid token is present
        String token = extractBearerToken(request);
        User currentUser = null;
        if (token != null) {
            currentUser = authService.getUserByToken(token).orElse(null);
            if (currentUser != null) {
                request.setAttribute(CURRENT_USER_ATTR, currentUser);
                request.setAttribute(CURRENT_TOKEN_ATTR, token);
            }
        }

        // Check method-level @RequireRole first, then class-level
        RequireRole requireRole = handlerMethod.getMethodAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = handlerMethod.getBeanType().getAnnotation(RequireRole.class);
        }

        if (requireRole == null) {
            return true; // Public endpoint
        }

        if (currentUser == null) {
            throw new UnauthorizedException("Authentication required. Please log in to continue.");
        }

        Role[] allowedRoles = requireRole.value();
        if (allowedRoles.length > 0 && !Arrays.asList(allowedRoles).contains(currentUser.getRole())) {
            throw new ForbiddenException("Access denied. You do not have permission for this action.");
        }

        return true;
    }

    public static User getCurrentUser(HttpServletRequest request) {
        Object attr = request.getAttribute(CURRENT_USER_ATTR);
        return (attr instanceof User user) ? user : null;
    }

    public static String getCurrentToken(HttpServletRequest request) {
        Object attr = request.getAttribute(CURRENT_TOKEN_ATTR);
        return (attr instanceof String token) ? token : null;
    }

    private String extractBearerToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7).trim();
        }
        return null;
    }
}
