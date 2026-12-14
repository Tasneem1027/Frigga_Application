package com.civictrack.model;

import com.civictrack.enums.ComplaintCategory;
import com.civictrack.enums.ComplaintStatus;
import com.civictrack.enums.Priority;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "complaints", indexes = {
        @Index(name = "idx_complaints_citizen", columnList = "citizen_id"),
        @Index(name = "idx_complaints_status", columnList = "status"),
        @Index(name = "idx_complaints_category", columnList = "category")
})
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_code", unique = true, length = 40)
    private String complaintCode;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ComplaintCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ComplaintStatus status = ComplaintStatus.SUBMITTED;

    @Column(nullable = false, length = 300)
    private String location;

    private Double latitude;
    private Double longitude;
    private String imageUrl;
    private String resolutionEvidenceUrl;
    private String rejectionReason;
    private Instant resolvedAt;
    @Column(length = 500)
    private String resolutionRemarks;
    @Column(length = 500)
    private String beforeWorkEvidenceUrl;
    @Column(length = 500)
    private String afterWorkEvidenceUrl;
    @Column(length = 1000)
    private String workerRemarks;
    private Instant workerStartedAt;
    private Instant completionSubmittedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "citizen_id", nullable = false)
    private User citizen;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "complaint", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("timestamp ASC")
    private List<ComplaintStatusHistory> history = new ArrayList<>();

    @PreUpdate
    void updateTimestamp() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getComplaintCode() { return complaintCode; }
    public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public ComplaintCategory getCategory() { return category; }
    public void setCategory(ComplaintCategory category) { this.category = category; }
    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }
    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getResolutionEvidenceUrl() { return resolutionEvidenceUrl; }
    public void setResolutionEvidenceUrl(String resolutionEvidenceUrl) { this.resolutionEvidenceUrl = resolutionEvidenceUrl; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    public String getResolutionRemarks() { return resolutionRemarks; }
    public void setResolutionRemarks(String resolutionRemarks) { this.resolutionRemarks = resolutionRemarks; }
    public String getBeforeWorkEvidenceUrl() { return beforeWorkEvidenceUrl; }
    public void setBeforeWorkEvidenceUrl(String value) { this.beforeWorkEvidenceUrl = value; }
    public String getAfterWorkEvidenceUrl() { return afterWorkEvidenceUrl; }
    public void setAfterWorkEvidenceUrl(String value) { this.afterWorkEvidenceUrl = value; }
    public String getWorkerRemarks() { return workerRemarks; }
    public void setWorkerRemarks(String value) { this.workerRemarks = value; }
    public Instant getWorkerStartedAt() { return workerStartedAt; }
    public void setWorkerStartedAt(Instant value) { this.workerStartedAt = value; }
    public Instant getCompletionSubmittedAt() { return completionSubmittedAt; }
    public void setCompletionSubmittedAt(Instant value) { this.completionSubmittedAt = value; }
    public User getCitizen() { return citizen; }
    public void setCitizen(User citizen) { this.citizen = citizen; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<ComplaintStatusHistory> getHistory() { return history; }
}
