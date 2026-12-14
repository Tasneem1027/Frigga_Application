package com.civictrack.repository;

import com.civictrack.model.Complaint;
import com.civictrack.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    @EntityGraph(attributePaths = {"citizen", "history", "history.updatedBy"})
    Page<Complaint> findByCitizen(User citizen, Pageable pageable);
}
