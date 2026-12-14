package com.civictrack.service;

import com.civictrack.dto.ComplaintDtos.*;
import com.civictrack.enums.ComplaintStatus;
import com.civictrack.enums.Priority;
import com.civictrack.model.Complaint;
import com.civictrack.model.ComplaintStatusHistory;
import com.civictrack.model.Role;
import com.civictrack.model.User;
import com.civictrack.repository.ComplaintRepository;
import com.civictrack.repository.ComplaintStatusHistoryRepository;
import com.civictrack.repository.AssignmentRepository;
import com.civictrack.repository.DepartmentRepository;
import com.civictrack.repository.UserRepository;
import com.civictrack.repository.NotificationRepository;
import com.civictrack.model.Notification;
import com.civictrack.model.Assignment;
import com.civictrack.model.Department;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ComplaintService {
    private final ComplaintRepository complaintRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final AssignmentRepository assignmentRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public ComplaintService(ComplaintRepository complaintRepository,
                            ComplaintStatusHistoryRepository historyRepository,
                            AssignmentRepository assignmentRepository,
                            DepartmentRepository departmentRepository,
                            UserRepository userRepository,
                            NotificationRepository notificationRepository) {
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.assignmentRepository = assignmentRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public ComplaintResponse create(CreateComplaintRequest request, User citizen) {
        if (citizen.getRole() != Role.CITIZEN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only citizens can submit complaints");
        }
        Complaint complaint = new Complaint();
        complaint.setTitle(request.title().trim());
        complaint.setDescription(request.description().trim());
        complaint.setCategory(request.category());
        complaint.setLocation(request.location().trim());
        complaint.setLatitude(request.latitude());
        complaint.setLongitude(request.longitude());
        complaint.setPriority(request.priority() == null ? Priority.MEDIUM : request.priority());
        complaint.setImageUrl(request.imageUrl());
        complaint.setCitizen(citizen);
        complaint = complaintRepository.save(complaint);
        return toResponse(complaint);
    }

    public Page<ComplaintResponse> getMyComplaints(User citizen, Pageable pageable) {
        return complaintRepository.findByCitizen(citizen, pageable).map(this::toResponse);
    }

    public Page<ComplaintResponse> getAll(Pageable pageable, User requester) {
        if (requester.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can view all complaints");
        }
        return complaintRepository.findAll(pageable).map(this::toResponse);
    }

    @Transactional
    public ComplaintResponse verify(Long id, User admin, String remarks) {
        requireAdmin(admin);
        Complaint complaint = find(id);
        if (complaint.getStatus() != ComplaintStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only submitted complaints can be verified");
        }
        return changeStatus(complaint, ComplaintStatus.VERIFIED, admin,
                remarks == null || remarks.isBlank() ? "Complaint accepted and verified" : remarks);
    }

    @Transactional
    public ComplaintResponse reject(Long id, User admin, String reason) {
        requireAdmin(admin);
        if (reason == null || reason.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required");
        }
        Complaint complaint = find(id);
        if (complaint.getStatus() == ComplaintStatus.RESOLVED
                || complaint.getStatus() == ComplaintStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Complaint cannot be rejected in its current status");
        }
        complaint.setRejectionReason(reason.trim());
        return changeStatus(complaint, ComplaintStatus.REJECTED, admin, reason.trim());
    }

    @Transactional
    public ComplaintResponse assign(Long id, Long departmentId, Long workerId, String remarks, User admin) {
        requireAdmin(admin);
        Complaint complaint = find(id);
        if (complaint.getStatus() != ComplaintStatus.VERIFIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Complaint must be verified before assignment");
        }
        Department department = departmentRepository.findById(departmentId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        if (!department.isActive()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Department is inactive");
        }
        User worker = userRepository.findById(workerId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));
        if (worker.getRole() != Role.WORKER || !worker.isActive()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only active workers can be assigned");
        }

        Assignment assignment = assignmentRepository.findByComplaint(complaint).orElse(new Assignment());
        assignment.setComplaint(complaint);
        assignment.setDepartment(department);
        assignment.setWorker(worker);
        assignment.setAssignedAt(java.time.Instant.now());
        assignment.setRemarks(remarks);
        assignmentRepository.save(assignment);

        Notification notification=new Notification();
        notification.setUser(worker);
        notification.setTitle("New complaint assignment");
        notification.setMessage("You have been assigned "+complaint.getComplaintCode()+": "+complaint.getTitle());
        notificationRepository.save(notification);
        return changeStatus(complaint, ComplaintStatus.ASSIGNED, admin,
                remarks == null || remarks.isBlank() ? "Complaint assigned to " + worker.getName() : remarks);
    }

    @Transactional
    public ComplaintResponse changePriority(Long id, Priority priority, User admin) {
        requireAdmin(admin);
        Complaint complaint = find(id);
        complaint.setPriority(priority);
        complaintRepository.save(complaint);
        return toResponse(complaint);
    }

    private ComplaintResponse changeStatus(Complaint complaint, ComplaintStatus next,
                                           User actor, String remarks) {
        ComplaintStatus previous = complaint.getStatus();
        complaint.setStatus(next);
        complaint = complaintRepository.save(complaint);
        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(complaint);
        history.setPreviousStatus(previous);
        history.setNewStatus(next);
        history.setUpdatedBy(actor);
        history.setRemarks(remarks);
        historyRepository.save(history);
        return toResponse(complaint);
    }

    private void requireAdmin(User user) {
        if (user.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can manage complaints");
        }
    }

    public ComplaintResponse getById(Long id, User requester) {
        Complaint complaint = find(id);
        if (requester.getRole() == Role.CITIZEN
                && !complaint.getCitizen().getId().equals(requester.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only access your own complaints");
        }
        return toResponse(complaint);
    }

    @Transactional
    public void delete(Long id, User requester) {
        Complaint complaint = find(id);
        if (requester.getRole() != Role.ADMIN
                && !complaint.getCitizen().getId().equals(requester.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own complaints");
        }
        if (complaint.getStatus() != ComplaintStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only submitted complaints can be cancelled");
        }
        complaintRepository.delete(complaint);
    }

    @Transactional
    public ComplaintResponse update(Long id, CreateComplaintRequest request, User requester) {
        Complaint complaint = find(id);
        if (requester.getRole() == Role.CITIZEN
                && !complaint.getCitizen().getId().equals(requester.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only edit your own complaints");
        }
        if (complaint.getStatus() != ComplaintStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only submitted complaints can be edited");
        }
        complaint.setTitle(request.title().trim());
        complaint.setDescription(request.description().trim());
        complaint.setCategory(request.category());
        complaint.setLocation(request.location().trim());
        complaint.setLatitude(request.latitude());
        complaint.setLongitude(request.longitude());
        complaint.setPriority(request.priority() == null ? Priority.MEDIUM : request.priority());
        complaint.setImageUrl(request.imageUrl());
        return toResponse(complaintRepository.save(complaint));
    }

    @Transactional
    public ComplaintResponse updateStatus(Long id, StatusUpdateRequest request, User actor) {
        if (actor.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can update complaint status");
        }
        Complaint complaint = find(id);
        ComplaintStatus previous = complaint.getStatus();
        ComplaintStatus next = request.status();
        if (!isValidTransition(previous, next, request.rejectionReason())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Invalid complaint status transition");
        }
        if (next == ComplaintStatus.REJECTED) {
            complaint.setRejectionReason(request.rejectionReason());
        }
        complaint.setStatus(next);
        complaint = complaintRepository.save(complaint);
        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(complaint);
        history.setPreviousStatus(previous);
        history.setNewStatus(next);
        history.setUpdatedBy(actor);
        history.setRemarks(next == ComplaintStatus.REJECTED
                ? request.rejectionReason()
                : request.remarks());
        historyRepository.save(history);
        return toResponse(complaint);
    }

    private boolean isValidTransition(ComplaintStatus previous, ComplaintStatus next,
                                      String rejectionReason) {
        if (next == ComplaintStatus.REJECTED) {
            return previous == ComplaintStatus.SUBMITTED
                    && rejectionReason != null && !rejectionReason.isBlank();
        }
        return switch (previous) {
            case SUBMITTED -> next == ComplaintStatus.VERIFIED;
            case VERIFIED -> next == ComplaintStatus.ASSIGNED;
            case ASSIGNED -> next == ComplaintStatus.IN_PROGRESS;
            case IN_PROGRESS -> next == ComplaintStatus.RESOLVED;
            case RESOLVED, REJECTED -> false;
        };
    }

    private Complaint find(Long id) {
        return complaintRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found")
        );
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        List<HistoryResponse> history = complaint.getHistory().stream()
                .map(item -> new HistoryResponse(
                        item.getPreviousStatus(),
                        item.getNewStatus(),
                        item.getUpdatedBy().getName(),
                        item.getRemarks(),
                        item.getTimestamp()))
                .toList();
        return new ComplaintResponse(
                complaint.getId(),
                complaint.getComplaintCode(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getPriority(),
                complaint.getStatus(),
                complaint.getLocation(),
                complaint.getLatitude(),
                complaint.getLongitude(),
                complaint.getImageUrl(),
                complaint.getResolutionEvidenceUrl(),
                complaint.getRejectionReason(),
                complaint.getResolvedAt(),
                complaint.getResolutionRemarks(),
                complaint.getBeforeWorkEvidenceUrl(),
                complaint.getAfterWorkEvidenceUrl(),
                complaint.getWorkerRemarks(),
                complaint.getWorkerStartedAt(),
                complaint.getCompletionSubmittedAt(),
                complaint.getCitizen().getId(),
                complaint.getCitizen().getName(),
                complaint.getCreatedAt(),
                complaint.getUpdatedAt(),
                history
        );
    }
}
