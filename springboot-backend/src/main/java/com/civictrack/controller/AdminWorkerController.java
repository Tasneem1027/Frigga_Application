package com.civictrack.controller;

import com.civictrack.dto.AdminDtos.WorkerRequest;
import com.civictrack.model.Department;
import com.civictrack.model.Role;
import com.civictrack.model.User;
import com.civictrack.repository.DepartmentRepository;
import com.civictrack.repository.UserRepository;
import java.util.List;
import com.civictrack.dto.AdminDtos.WorkerResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.jdbc.core.JdbcTemplate;

@RestController
@RequestMapping("/api/admin/workers")
public class AdminWorkerController {
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public AdminWorkerController(UserRepository userRepository, DepartmentRepository departmentRepository,
                                 PasswordEncoder passwordEncoder, JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public List<WorkerResponse> all(@RequestParam(required=false) Boolean active) {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.WORKER)
                .filter(user -> active == null || user.isActive() == active)
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkerResponse create(@RequestBody WorkerRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Worker email already exists");
        }
        User worker = new User();
        worker.setName(request.name().trim());
        worker.setEmail(request.email().trim().toLowerCase());
        worker.setPhoneNumber(request.phoneNumber());
        worker.setRole(Role.WORKER);
        worker.setActive(request.active() == null || request.active());
        worker.setPassword(passwordEncoder.encode(
                request.password() == null || request.password().isBlank() ? "Worker123!" : request.password()));
        if (request.departmentId() != null) {
            Department department = departmentRepository.findById(request.departmentId()).orElseThrow(
                    () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
            worker.setDepartment(department);
        }
        return toResponse(userRepository.save(worker));
    }

    @PutMapping("/{id}")
    public WorkerResponse update(@PathVariable Long id, @RequestBody WorkerRequest request) {
        User worker = workerRepository(id);
        worker.setName(request.name().trim());
        worker.setEmail(request.email().trim().toLowerCase());
        worker.setPhoneNumber(request.phoneNumber());
        if (request.departmentId() != null) {
            worker.setDepartment(departmentRepository.findById(request.departmentId()).orElseThrow(
                    () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found")));
        }
        if (request.active() != null) worker.setActive(request.active());
        if (request.password() != null && !request.password().isBlank()) {
            worker.setPassword(passwordEncoder.encode(request.password()));
        }
        return toResponse(userRepository.save(worker));
    }

    @PatchMapping("/{id}/active")
    public WorkerResponse setActive(@PathVariable Long id, @RequestParam boolean active) {
        User worker = workerRepository(id);
        worker.setActive(active);
        return toResponse(userRepository.save(worker));
    }

    private User workerRepository(Long id) {
        User worker = userRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));
        if (worker.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a worker");
        }
        return worker;
    }

    private WorkerResponse toResponse(User worker) {
        Long assigned = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM complaint_assignments WHERE worker_id=?", Long.class, worker.getId());
        Long completed = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM complaint_assignments ca JOIN complaints c ON c.id=ca.complaint_id " +
                "WHERE ca.worker_id=? AND c.status='RESOLVED'", Long.class, worker.getId());
        return new WorkerResponse(
                worker.getId(), worker.getName(), worker.getEmail(), worker.getPhoneNumber(),
                worker.getDepartment() == null ? null : worker.getDepartment().getId(),
                worker.getDepartment() == null ? null : worker.getDepartment().getName(),
                worker.isActive(), assigned == null ? 0 : assigned, completed == null ? 0 : completed);
    }
}
