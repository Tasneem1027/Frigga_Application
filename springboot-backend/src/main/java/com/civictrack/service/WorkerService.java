package com.civictrack.service;

import com.civictrack.dto.ComplaintDtos.ComplaintResponse;
import com.civictrack.dto.ComplaintDtos.HistoryResponse;
import com.civictrack.dto.WorkerDtos.*;
import com.civictrack.enums.ComplaintStatus;
import com.civictrack.model.*;
import com.civictrack.repository.*;
import com.civictrack.dto.WorkerDtos.*;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WorkerService {
    private final AssignmentRepository assignmentRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public WorkerService(AssignmentRepository assignmentRepository,
                         ComplaintRepository complaintRepository,
                         ComplaintStatusHistoryRepository historyRepository,
                         NotificationRepository notificationRepository,
                         UserRepository userRepository) {
        this.assignmentRepository=assignmentRepository;
        this.complaintRepository=complaintRepository;
        this.historyRepository=historyRepository;
        this.notificationRepository=notificationRepository;
        this.userRepository=userRepository;
    }

    private void requireWorker(User worker){
        if(worker.getRole()!=Role.WORKER) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Worker account required");
    }

    @Transactional(readOnly=true)
    public DashboardResponse dashboard(User worker){
        requireWorker(worker);
        List<Assignment> assignments=assignmentRepository.findAll().stream()
                .filter(a->a.getWorker()!=null&&a.getWorker().getId().equals(worker.getId()))
                .toList();
        long assigned=assignments.size();
        long pending=assignments.stream().filter(a->a.getComplaint().getStatus()==ComplaintStatus.ASSIGNED).count();
        long progress=assignments.stream().filter(a->a.getComplaint().getStatus()==ComplaintStatus.IN_PROGRESS).count();
        long completed=assignments.stream().filter(a->a.getComplaint().getStatus()==ComplaintStatus.RESOLVED
                ||a.getComplaint().getCompletionSubmittedAt()!=null).count();
        List<ComplaintResponse> recent=assignments.stream()
                .sorted((a,b)->{
                    Instant av=a.getAssignedAt()==null?Instant.EPOCH:a.getAssignedAt();
                    Instant bv=b.getAssignedAt()==null?Instant.EPOCH:b.getAssignedAt();
                    return bv.compareTo(av);
                }).limit(10).map(a->toComplaint(a.getComplaint())).toList();
        return new DashboardResponse(assigned,pending,progress,completed,recent);
    }

    @Transactional(readOnly=true)
    public List<ComplaintResponse> assignments(User worker){
        requireWorker(worker);
        return assignmentRepository.findAll().stream()
                .filter(a->a.getWorker()!=null&&a.getWorker().getId().equals(worker.getId()))
                .map(a->toComplaint(a.getComplaint())).toList();
    }

    @Transactional(readOnly=true)
    public ComplaintResponse detail(Long complaintId, User worker){
        requireWorker(worker);
        Complaint complaint=complaintRepository.findById(complaintId).orElseThrow(
                ()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Complaint not found"));
        Assignment assignment=assignmentRepository.findByComplaint(complaint).orElseThrow(
                ()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Complaint is not assigned"));
        if(assignment.getWorker()==null||!assignment.getWorker().getId().equals(worker.getId())){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You can only view assigned complaints");
        }
        return toComplaint(complaint);
    }

    @Transactional
    public ComplaintResponse accept(Long complaintId,WorkUpdateRequest request,User worker){
        requireWorker(worker);
        Complaint complaint=ownedComplaint(complaintId,worker);
        if(complaint.getStatus()!=ComplaintStatus.ASSIGNED){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Only assigned tasks can be accepted");
        }
        complaint.setWorkerStartedAt(Instant.now());
        complaint.setWorkerRemarks(request.remarks());
        complaint.setBeforeWorkEvidenceUrl(request.beforeEvidenceUrl());
        return changeStatus(complaint,ComplaintStatus.IN_PROGRESS,worker,
                request.remarks()==null||request.remarks().isBlank()?"Worker accepted and started work":request.remarks());
    }

    @Transactional
    public ComplaintResponse update(Long complaintId,WorkUpdateRequest request,User worker){
        requireWorker(worker);
        Complaint complaint=ownedComplaint(complaintId,worker);
        if(complaint.getStatus()!=ComplaintStatus.IN_PROGRESS){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Only in-progress tasks can be updated");
        }
        complaint.setWorkerRemarks(request.remarks());
        if(request.beforeEvidenceUrl()!=null) complaint.setBeforeWorkEvidenceUrl(request.beforeEvidenceUrl());
        if(request.afterEvidenceUrl()!=null) complaint.setAfterWorkEvidenceUrl(request.afterEvidenceUrl());
        complaintRepository.save(complaint);
        addHistory(complaint,ComplaintStatus.IN_PROGRESS,ComplaintStatus.IN_PROGRESS,worker,
                request.remarks()==null?"Work progress updated":request.remarks());
        return toComplaint(complaint);
    }

    @Transactional
    public ComplaintResponse complete(Long complaintId,WorkUpdateRequest request,User worker){
        requireWorker(worker);
        Complaint complaint=ownedComplaint(complaintId,worker);
        if(complaint.getStatus()!=ComplaintStatus.IN_PROGRESS){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Only in-progress tasks can be completed");
        }
        complaint.setCompletionSubmittedAt(Instant.now());
        complaint.setWorkerRemarks(request.remarks());
        if(request.beforeEvidenceUrl()!=null) complaint.setBeforeWorkEvidenceUrl(request.beforeEvidenceUrl());
        if(request.afterEvidenceUrl()!=null) complaint.setAfterWorkEvidenceUrl(request.afterEvidenceUrl());
        complaint.setResolutionEvidenceUrl(request.afterEvidenceUrl());
        complaintRepository.save(complaint);
        addHistory(complaint,ComplaintStatus.IN_PROGRESS,ComplaintStatus.IN_PROGRESS,worker,
                request.remarks()==null?"Completion evidence submitted":request.remarks());
        Notification notification=new Notification();
        User admin=adminForNotification();
        if(admin==null) return toComplaint(complaint);
        notification.setUser(admin);
        notification.setTitle("Worker completion submitted");
        notification.setMessage(worker.getName()+" submitted completion evidence for "+complaint.getComplaintCode());
        notificationRepository.save(notification);
        return toComplaint(complaint);
    }

    private User adminForNotification(){
        return userRepository.findAll().stream()
                .filter(user->user.getRole()==Role.ADMIN)
                .findFirst().orElse(null);
    }

    private Complaint ownedComplaint(Long id,User worker){
        Complaint complaint=complaintRepository.findById(id).orElseThrow(
                ()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Complaint not found"));
        Assignment assignment=assignmentRepository.findByComplaint(complaint).orElseThrow(
                ()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Complaint is not assigned"));
        if(assignment.getWorker()==null||!assignment.getWorker().getId().equals(worker.getId())){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Complaint is assigned to another worker");
        }
        return complaint;
    }

    private ComplaintResponse changeStatus(Complaint complaint,ComplaintStatus next,User actor,String remarks){
        ComplaintStatus previous=complaint.getStatus();
        complaint.setStatus(next);
        complaintRepository.save(complaint);
        addHistory(complaint,previous,next,actor,remarks);
        return toComplaint(complaint);
    }

    private void addHistory(Complaint complaint,ComplaintStatus previous,ComplaintStatus next,User actor,String remarks){
        ComplaintStatusHistory history=new ComplaintStatusHistory();
        history.setComplaint(complaint);history.setPreviousStatus(previous);history.setNewStatus(next);
        history.setUpdatedBy(actor);history.setRemarks(remarks);historyRepository.save(history);
    }

    private ComplaintResponse toComplaint(Complaint complaint){
        List<HistoryResponse> history=complaint.getHistory()==null?List.of():complaint.getHistory().stream()
                .map(h->new HistoryResponse(h.getPreviousStatus(),h.getNewStatus(),h.getUpdatedBy()==null?null:h.getUpdatedBy().getName(),h.getRemarks(),h.getTimestamp())).toList();
        return new ComplaintResponse(complaint.getId(),complaint.getComplaintCode(),complaint.getTitle(),
                complaint.getDescription(),complaint.getCategory(),complaint.getPriority(),complaint.getStatus(),
                complaint.getLocation(),complaint.getLatitude(),complaint.getLongitude(),complaint.getImageUrl(),
                complaint.getResolutionEvidenceUrl(),complaint.getRejectionReason(),complaint.getResolvedAt(),
                complaint.getResolutionRemarks(),complaint.getBeforeWorkEvidenceUrl(),
                complaint.getAfterWorkEvidenceUrl(),complaint.getWorkerRemarks(),
                complaint.getWorkerStartedAt(),complaint.getCompletionSubmittedAt(),
                complaint.getCitizen().getId(),complaint.getCitizen().getName(),
                complaint.getCreatedAt(),complaint.getUpdatedAt(),history);
    }
}
