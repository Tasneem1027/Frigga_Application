package com.civictrack.controller;

import com.civictrack.dto.AuthDtos;
import com.civictrack.model.User;
import com.civictrack.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.civictrack.security.JwtService;
import com.civictrack.security.RevokedTokenService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final JwtService jwtService;
    private final RevokedTokenService revokedTokenService;

    public AuthController(AuthService authService, JwtService jwtService,
                          RevokedTokenService revokedTokenService) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.revokedTokenService = revokedTokenService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthDtos.AuthResponse register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public AuthDtos.UserResponse me(@AuthenticationPrincipal User user) {
        return new AuthDtos.UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(), user.getRole(), user.getCreatedAt()
        );
    }

    @PostMapping("/logout")
    public AuthDtos.MessageResponse logout(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) {
            try {
                revokedTokenService.revoke(jwtService.parseToken(authorization.substring(7)));
            } catch (Exception ignored) {
            }
        }
        return new AuthDtos.MessageResponse(true, "Logout successful");
    }
}
