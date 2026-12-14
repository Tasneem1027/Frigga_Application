package com.civictrack.dto;

import java.util.List;
import java.util.Map;

public class AdminDtos {
    public record SummaryResponse(
            long totalComplaints,
            long pendingComplaints,
            long verifiedComplaints,
            long inProgressComplaints,
            long resolvedComplaints,
            long rejectedComplaints,
            long activeWorkers,
            long inactiveWorkers,
            long activeDepartments
    ) {}

    public record NameCount(String name, long count) {}
    public record MonthCount(String month, long count) {}
    public record DashboardResponse(
            SummaryResponse summary,
            List<NameCount> categories,
            List<NameCount> statuses,
            List<MonthCount> monthly,
            List<Map<String, Object>> recentComplaints
    ) {}

    public record DepartmentRequest(String name, String description, Boolean active) {}
    public record WorkerRequest(String name, String email, String phoneNumber, Long departmentId, Boolean active, String password) {}
    public record AssignRequest(Long departmentId, Long workerId, String remarks) {}
    public record StatusRequest(String status, String remarks, String rejectionReason) {}
    public record PriorityRequest(String priority) {}
    public record WorkerResponse(Long id, String name, String email, String phoneNumber,
                                 Long departmentId, String departmentName, boolean active,
                                 long assignedComplaints, long completedComplaints) {}
    public record DepartmentResponse(Long id, String name, String description, boolean active,
                                     long assignedWorkers, long totalComplaints,
                                     long pendingComplaints, long resolvedComplaints) {}
}
