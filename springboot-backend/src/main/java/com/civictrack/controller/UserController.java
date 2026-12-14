package com.civictrack.controller;

import com.civictrack.dto.AuthDtos;
import com.civictrack.dto.UserDtos;
import com.civictrack.model.User;
import com.civictrack.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public AuthDtos.UserResponse me(@AuthenticationPrincipal User user) {
        return new AuthDtos.UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(), user.getRole(), user.getCreatedAt()
        );
    }

    @PutMapping("/me")
    public AuthDtos.UserResponse updateProfile(@Valid @RequestBody UserDtos.UpdateProfileRequest request,
                                               @AuthenticationPrincipal User user) {
        user.setName(request.name().trim());
        user = userRepository.save(user);
        return new AuthDtos.UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(), user.getRole(), user.getCreatedAt()
        );
    }

    @GetMapping
    public List<AuthDtos.UserResponse> listUsers(@AuthenticationPrincipal User requester) {
        if (requester.getRole() != com.civictrack.model.Role.ADMIN) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "Only admins can view users");
        }
        return userRepository.findAll().stream()
                .map(user -> new AuthDtos.UserResponse(
                        user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(),
                        user.getRole(), user.getCreatedAt()))
                .toList();
    }
}
