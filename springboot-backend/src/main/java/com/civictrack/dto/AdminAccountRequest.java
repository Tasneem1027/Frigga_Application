package com.civictrack.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminAccountRequest(
        @NotBlank @Size(min = 2, max = 80) String name,
        @NotBlank @Email @Size(max = 160) String email,
        @Size(max = 20) String phoneNumber,
        @NotBlank @Size(min = 8, max = 72) String password
) {}
