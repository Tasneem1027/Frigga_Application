package com.civictrack.dto;

import com.civictrack.enums.ComplaintCategory;
import com.civictrack.enums.ComplaintStatus;
import com.civictrack.enums.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public class ComplaintDtos {
    public record CreateComplaintRequest(
            @NotBlank @Size(min = 5, max = 120) String title,
            @NotBlank @Size(min = 10, max = 2000) String description,
            @NotNull ComplaintCategory category,
            @NotBlank @Size(min = 3, max = 300) String location,
            Double latitude,
            Double longitude,
            Priority priority,
            String imageUrl
    ) {}

    public record StatusUpdateRequest(
            @NotNull ComplaintStatus status,
            @Size(max = 500) String remarks,
            @Size(max = 500) String rejectionReason
    ) {}

    public record HistoryResponse(
            ComplaintStatus previousStatus,
            ComplaintStatus newStatus,
            String updatedBy,
            String remarks,
            Instant timestamp
    ) {}

    public record ComplaintResponse(
            Long id,
            String complaintCode,
            String title,
            String description,
            ComplaintCategory category,
            Priority priority,
            ComplaintStatus status,
            String location,
            Double latitude,
            Double longitude,
            String imageUrl,
            String resolutionEvidenceUrl,
            String rejectionReason,
            Instant resolvedAt,
            String resolutionRemarks,
            String beforeWorkEvidenceUrl,
            String afterWorkEvidenceUrl,
            String workerRemarks,
            Instant workerStartedAt,
            Instant completionSubmittedAt,
            Long citizenId,
            String citizenName,
            Instant createdAt,
            Instant updatedAt,
            List<HistoryResponse> history
    ) {}
}
