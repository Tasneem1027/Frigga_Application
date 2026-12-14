package com.civictrack.controller;

import com.civictrack.dto.ComplaintDtos.*;
import com.civictrack.model.User;
import com.civictrack.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.civictrack.dto.AdminDtos;
import com.civictrack.enums.Priority;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse create(@Valid @RequestBody CreateComplaintRequest request,
                                    @AuthenticationPrincipal User user) {
        return complaintService.create(request, user);
    }

    @GetMapping("/my")
    public Page<ComplaintResponse> myComplaints(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return complaintService.getMyComplaints(user, pageable);
    }

    @GetMapping
    public Page<ComplaintResponse> allComplaints(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return complaintService.getAll(pageable, user);
    }

    @GetMapping("/{id}")
    public ComplaintResponse get(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return complaintService.getById(id, user);
    }

    @PutMapping("/{id}")
    public ComplaintResponse update(@PathVariable Long id,
                                    @Valid @RequestBody CreateComplaintRequest request,
                                    @AuthenticationPrincipal User user) {
        return complaintService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal User user) {
        complaintService.delete(id, user);
    }

    @PatchMapping("/{id}/status")
    public ComplaintResponse updateStatus(@PathVariable Long id,
                                          @Valid @RequestBody StatusUpdateRequest request,
                                          @AuthenticationPrincipal User user) {
        return complaintService.updateStatus(id, request, user);
    }

    @PostMapping("/{id}/verify")
    public ComplaintResponse verify(@PathVariable Long id,
                                    @RequestBody(required=false) java.util.Map<String,String> body,
                                    @AuthenticationPrincipal User user) {
        return complaintService.verify(id, user,
                body == null ? null : body.get("remarks"));
    }

    @PostMapping("/{id}/reject")
    public ComplaintResponse reject(@PathVariable Long id,
                                    @RequestBody java.util.Map<String,String> body,
                                    @AuthenticationPrincipal User user) {
        return complaintService.reject(id, user,
                body == null ? null : body.get("rejectionReason"));
    }

    @PostMapping("/{id}/assign")
    public ComplaintResponse assign(@PathVariable Long id,
                                    @RequestBody AdminDtos.AssignRequest request,
                                    @AuthenticationPrincipal User user) {
        return complaintService.assign(id, request.departmentId(), request.workerId(),
                request.remarks(), user);
    }

    @PatchMapping("/{id}/priority")
    public ComplaintResponse priority(@PathVariable Long id,
                                      @RequestBody AdminDtos.PriorityRequest request,
                                      @AuthenticationPrincipal User user) {
        return complaintService.changePriority(id, Priority.valueOf(request.priority()), user);
    }
}
