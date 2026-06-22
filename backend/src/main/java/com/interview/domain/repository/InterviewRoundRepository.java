package com.interview.domain.repository;

import com.interview.domain.entity.InterviewRound;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InterviewRoundRepository extends JpaRepository<InterviewRound, UUID> {

    List<InterviewRound> findByInterviewIdOrderByRoundOrderAsc(UUID interviewId);
}
