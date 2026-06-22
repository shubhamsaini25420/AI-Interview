package com.interview.domain.repository;

import com.interview.domain.entity.Interview;
import com.interview.domain.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, UUID> {

    List<InterviewQuestion> findByInterviewOrderByQuestionOrderAsc(Interview interview);

    @Query("SELECT q FROM InterviewQuestion q WHERE q.interview.id = :interviewId ORDER BY q.questionOrder ASC")
    List<InterviewQuestion> findByInterviewId(@Param("interviewId") UUID interviewId);

    @Query("SELECT q FROM InterviewQuestion q WHERE q.interview.id = :interviewId AND (q.isAnswered = false OR q.isAnswered IS NULL) ORDER BY q.questionOrder ASC")
    List<InterviewQuestion> findUnansweredQuestions(@Param("interviewId") UUID interviewId);

    @Query("SELECT COUNT(q) FROM InterviewQuestion q WHERE q.interview.id = :interviewId AND q.isAnswered = true")
    long countAnsweredQuestions(@Param("interviewId") UUID interviewId);

    @Query("SELECT q.questionText FROM InterviewQuestion q WHERE q.interview.candidate.id = :candidateId AND q.questionText IS NOT NULL")
    List<String> findAllQuestionTextsByCandidateId(@Param("candidateId") UUID candidateId);

    @Query("SELECT AVG(q.score) FROM InterviewQuestion q WHERE q.interview.id = :interviewId AND q.score IS NOT NULL")
    Double getAverageScoreForInterview(@Param("interviewId") UUID interviewId);
}
