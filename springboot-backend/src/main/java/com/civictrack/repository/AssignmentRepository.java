package com.civictrack.repository;

import com.civictrack.model.Assignment;
import com.civictrack.model.Complaint;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    Optional<Assignment> findByComplaint(Complaint complaint);
}
