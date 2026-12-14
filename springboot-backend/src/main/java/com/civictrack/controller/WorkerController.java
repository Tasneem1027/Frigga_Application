package com.civictrack.controller;

import com.civictrack.dto.ComplaintDtos.ComplaintResponse;
import com.civictrack.dto.WorkerDtos.*;
import com.civictrack.model.User;
import com.civictrack.repository.UserRepository;
import com.civictrack.service.WorkerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/worker")
public class WorkerController {
    private final WorkerService workerService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public WorkerController(WorkerService workerService,UserRepository userRepository,PasswordEncoder passwordEncoder){
        this.workerService=workerService;
        this.userRepository=userRepository;
        this.passwordEncoder=passwordEncoder;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard(@AuthenticationPrincipal User worker){
        return workerService.dashboard(worker);
    }

    @GetMapping("/complaints")
    public List<ComplaintResponse> assignments(@AuthenticationPrincipal User worker){
        return workerService.assignments(worker);
    }

    @GetMapping("/complaints/{id}")
    public ComplaintResponse detail(@PathVariable Long id,@AuthenticationPrincipal User worker){
        return workerService.detail(id,worker);
    }

    @PostMapping("/complaints/{id}/accept")
    public ComplaintResponse accept(@PathVariable Long id,@RequestBody(required=false) WorkUpdateRequest request,
                                    @AuthenticationPrincipal User worker){
        return workerService.accept(id,request==null?new WorkUpdateRequest(null,null,null):request,worker);
    }

    @PutMapping("/complaints/{id}/progress")
    public ComplaintResponse progress(@PathVariable Long id,@Valid @RequestBody WorkUpdateRequest request,
                                      @AuthenticationPrincipal User worker){
        return workerService.update(id,request,worker);
    }

    @PostMapping("/complaints/{id}/complete")
    public ComplaintResponse complete(@PathVariable Long id,@Valid @RequestBody WorkUpdateRequest request,
                                      @AuthenticationPrincipal User worker){
        return workerService.complete(id,request,worker);
    }

    @PutMapping("/profile")
    public User profile(@Valid @RequestBody WorkerUpdateRequest request,@AuthenticationPrincipal User worker){
        worker.setName(request.name().trim());
        worker.setPhoneNumber(request.phoneNumber());
        return userRepository.save(worker);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.OK)
    public java.util.Map<String,Object> password(@Valid @RequestBody PasswordUpdateRequest request,
                                                 @AuthenticationPrincipal User worker){
        if(!passwordEncoder.matches(request.currentPassword(),worker.getPassword())){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Current password is incorrect");
        }
        worker.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(worker);
        return java.util.Map.of("success",true,"message","Password updated successfully");
    }
}
