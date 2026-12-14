package com.civictrack.service;

import com.civictrack.dto.AuthDtos.*;
import com.civictrack.model.Role;
import com.civictrack.model.User;
import com.civictrack.repository.UserRepository;
import com.civictrack.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPhoneNumber(request.phoneNumber());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.CITIZEN);
        user = userRepository.save(user);
        return authenticatedResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!user.isActive() || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (request.selectedRole() != null && request.selectedRole() != user.getRole()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Selected login role does not match this account");
        }
        return authenticatedResponse(user);
    }

    private AuthResponse authenticatedResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        UserResponse response = new UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(), user.getRole(), user.getCreatedAt()
        );
        return new AuthResponse(token, "Bearer", response);
    }
}
