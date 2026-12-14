package com.civictrack.dto;

import com.civictrack.dto.ComplaintDtos.ComplaintResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public class WorkerDtos {
    public record DashboardResponse(long assigned, long pending, long inProgress, long completed,
                                    List<ComplaintResponse> recentAssignments) {}

    public record WorkerUpdateRequest(
            @NotBlank @Size(min=2,max=80) String name,
            @Size(max=20) String phoneNumber
    ) {}

    public record PasswordUpdateRequest(
            @NotBlank @Size(min=8,max=72) String currentPassword,
            @NotBlank @Size(min=8,max=72) String newPassword
    ) {}

    public record WorkUpdateRequest(
            @Size(max=1000) String remarks,
            @Size(max=500) String beforeEvidenceUrl,
            @Size(max=500) String afterEvidenceUrl
    ) {}

    public record NotificationResponse(Long id,String title,String message,boolean read,Instant createdAt) {}
}
