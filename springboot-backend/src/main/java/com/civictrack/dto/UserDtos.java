package com.civictrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserDtos {
    public record UpdateProfileRequest(
            @NotBlank @Size(min = 2, max = 80) String name
    ) {}
}
