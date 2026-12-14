package com.civictrack.dto;

import com.civictrack.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class AuthDtos {
    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 80) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @Size(max = 20) String phoneNumber,
            @NotBlank @Size(min = 8, max = 72) String password
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password,
            Role selectedRole
    ) {}

    public record UserResponse(Long id, String name, String email, String phoneNumber, Role role, Instant createdAt) {}

    public record AuthResponse(String token, String tokenType, UserResponse user) {}

    public record MessageResponse(boolean success, String message) {}
}
