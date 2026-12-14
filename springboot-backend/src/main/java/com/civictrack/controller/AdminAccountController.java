package com.civictrack.controller;

import com.civictrack.dto.AdminAccountRequest;
import com.civictrack.model.Role;
import com.civictrack.model.User;
import com.civictrack.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminAccountController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/create-account")
    public AuthDtosResponse create(@Valid @RequestBody AdminAccountRequest request,
                                   @AuthenticationPrincipal User requester) {
        if (requester == null || requester.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only authorized admins can create admin accounts");
        }
        String email=request.email().trim().toLowerCase();
        if(userRepository.existsByEmailIgnoreCase(email)){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"An account with this email already exists");
        }
        User user=new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPhoneNumber(request.phoneNumber());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.ADMIN);
        user=userRepository.save(user);
        return new AuthDtosResponse(user.getId(),user.getName(),user.getEmail(),user.getRole().name());
    }

    public record AuthDtosResponse(Long id,String name,String email,String role){}
}
