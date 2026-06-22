package com.interview.domain.repository;

import com.interview.domain.entity.Interview;
import com.interview.domain.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, UUID> {

    Page<Interview> findByCandidate(User candidate, Pageable pageable);

    List<Interview> findByCandidateOrderByCreatedAtDesc(User candidate);

    Page<Interview> findByStatus(Interview.InterviewStatus status, Pageable pageable);

    Page<Interview> findByType(Interview.InterviewType type, Pageable pageable);

    @Query("SELECT i FROM Interview i WHERE i.candidate.id = :candidateId AND i.status = :status")
    List<Interview> findByCandidateIdAndStatus(@Param("candidateId") UUID candidateId,
                                                @Param("status") Interview.InterviewStatus status);

    @Query("SELECT COUNT(i) FROM Interview i WHERE i.status = :status")
    long countByStatus(@Param("status") Interview.InterviewStatus status);

    @Query("SELECT COUNT(i) FROM Interview i WHERE i.createdAt >= :since")
    long countCreatedSince(@Param("since") LocalDateTime since);

    @Query("SELECT AVG(i.overallScore) FROM Interview i WHERE i.candidate.id = :candidateId AND i.overallScore IS NOT NULL")
    Double getAverageScoreForCandidate(@Param("candidateId") UUID candidateId);

    @Query("SELECT AVG(i.overallScore) FROM Interview i WHERE i.overallScore IS NOT NULL")
    Double getAverageOverallScore();

    @Query("SELECT i FROM Interview i WHERE i.scheduledAt BETWEEN :start AND :end")
    List<Interview> findScheduledBetween(@Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);

    @Query(value = """
        SELECT DATE(i.created_at) as date, COUNT(*) as count
        FROM interviews i
        WHERE i.created_at >= :since
        GROUP BY DATE(i.created_at)
        ORDER BY date
        """, nativeQuery = true)
    List<Object[]> countDailyInterviewsSince(@Param("since") LocalDateTime since);
}
