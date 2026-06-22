package com.interview.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "interview_rounds")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class InterviewRound {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_id", nullable = false)
    private Interview interview;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoundType roundType;

    @Column(nullable = false)
    private Integer roundOrder;

    @Enumerated(EnumType.STRING)
    private RoundStatus status = RoundStatus.PENDING;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Double roundScore;

    @Column(columnDefinition = "TEXT")
    private String roundSummary;

    @OneToMany(mappedBy = "round", fetch = FetchType.LAZY)
    private List<InterviewQuestion> questions = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public InterviewRound() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Interview getInterview() { return interview; }
    public void setInterview(Interview i) { this.interview = i; }
    public RoundType getRoundType() { return roundType; }
    public void setRoundType(RoundType t) { this.roundType = t; }
    public Integer getRoundOrder() { return roundOrder; }
    public void setRoundOrder(Integer o) { this.roundOrder = o; }
    public RoundStatus getStatus() { return status; }
    public void setStatus(RoundStatus s) { this.status = s; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime t) { this.startedAt = t; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime t) { this.completedAt = t; }
    public Double getRoundScore() { return roundScore; }
    public void setRoundScore(Double s) { this.roundScore = s; }
    public String getRoundSummary() { return roundSummary; }
    public void setRoundSummary(String s) { this.roundSummary = s; }
    public List<InterviewQuestion> getQuestions() { return questions; }
    public void setQuestions(List<InterviewQuestion> q) { this.questions = q; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime t) { this.createdAt = t; }

    public enum RoundType { HR, TECHNICAL, CODING, BEHAVIORAL }
    public enum RoundStatus { PENDING, IN_PROGRESS, COMPLETED, SKIPPED }
}
