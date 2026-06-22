package com.interview.domain.repository;

import com.interview.domain.entity.Resume;
import com.interview.domain.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, UUID> {

    List<Resume> findByCandidateOrderByUploadedAtDesc(User candidate);

    Page<Resume> findByCandidate(User candidate, Pageable pageable);

    Optional<Resume> findTopByCandidateOrderByUploadedAtDesc(User candidate);

    @Query("SELECT r FROM Resume r WHERE r.candidate.id = :candidateId ORDER BY r.uploadedAt DESC")
    List<Resume> findByCandidateId(@Param("candidateId") UUID candidateId);

    @Query("SELECT COUNT(r) FROM Resume r WHERE r.status = :status")
    long countByStatus(@Param("status") Resume.ResumeStatus status);
}
