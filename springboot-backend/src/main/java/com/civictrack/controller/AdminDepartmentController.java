package com.civictrack.controller;

import com.civictrack.dto.AdminDtos.DepartmentRequest;
import com.civictrack.model.Department;
import com.civictrack.repository.DepartmentRepository;
import jakarta.validation.Valid;
import java.util.List;
import com.civictrack.dto.AdminDtos.DepartmentResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/departments")
public class AdminDepartmentController {
    private final DepartmentRepository departmentRepository;
    private final JdbcTemplate jdbcTemplate;

    public AdminDepartmentController(DepartmentRepository departmentRepository, JdbcTemplate jdbcTemplate) {
        this.departmentRepository = departmentRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public List<DepartmentResponse> all() {
        return departmentRepository.findAll().stream().map(department -> new DepartmentResponse(
                department.getId(), department.getName(), department.getDescription(), department.isActive(),
                count("SELECT COUNT(*) FROM users u WHERE u.role='WORKER' AND u.department_id=?", department.getId()),
                count("SELECT COUNT(*) FROM complaint_assignments ca JOIN complaints c ON c.id=ca.complaint_id WHERE ca.department_id=?", department.getId()),
                count("SELECT COUNT(*) FROM complaint_assignments ca JOIN complaints c ON c.id=ca.complaint_id WHERE ca.department_id=? AND c.status='SUBMITTED'", department.getId()),
                count("SELECT COUNT(*) FROM complaint_assignments ca JOIN complaints c ON c.id=ca.complaint_id WHERE ca.department_id=? AND c.status='RESOLVED'", department.getId())
        )).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Department create(@RequestBody DepartmentRequest request) {
        Department department = new Department();
        department.setName(request.name().trim());
        department.setDescription(request.description());
        department.setActive(request.active() == null || request.active());
        return departmentRepository.save(department);
    }

    @PutMapping("/{id}")
    public Department update(@PathVariable Long id, @RequestBody DepartmentRequest request) {
        Department department = departmentRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        department.setName(request.name().trim());
        department.setDescription(request.description());
        if (request.active() != null) department.setActive(request.active());
        return departmentRepository.save(department);
    }

    @PatchMapping("/{id}/active")
    public Department setActive(@PathVariable Long id, @RequestParam boolean active) {
        Department department = departmentRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        department.setActive(active);
        return departmentRepository.save(department);
    }

    private long count(String sql, Long id) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class, id);
        return value == null ? 0 : value;
    }
}
