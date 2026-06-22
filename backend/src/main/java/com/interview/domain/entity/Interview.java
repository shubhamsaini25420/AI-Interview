package com.interview.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "interviews")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resume resume;

    @Column(nullable = false)
    private String title;

    private String jobRole;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InterviewType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private InterviewStatus status = InterviewStatus.SCHEDULED;

    private LocalDateTime scheduledAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer durationMinutes;

    private Double technicalScore;
    private Double communicationScore;
    private Double confidenceScore;
    private Double problemSolvingScore;
    private Double overallScore;

    @Column(columnDefinition = "TEXT")
    private String recommendation;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Builder.Default
    private boolean voiceEnabled = false;

    private String recordingFilePath;
    private Long recordingSizeBytes;
    private Integer recordingDurationSeconds;

    @OneToMany(mappedBy = "interview", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("questionOrder ASC")
    @Builder.Default
    private List<InterviewQuestion> questions = new ArrayList<>();

    @OneToMany(mappedBy = "interview", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("roundOrder ASC")
    @Builder.Default
    private List<InterviewRound> rounds = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public Interview() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public User getCandidate() { return candidate; }
    public void setCandidate(User c) { this.candidate = c; }
    public Resume getResume() { return resume; }
    public void setResume(Resume r) { this.resume = r; }
    public String getTitle() { return title; }
    public void setTitle(String t) { this.title = t; }
    public String getJobRole() { return jobRole; }
    public void setJobRole(String j) { this.jobRole = j; }
    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String j) { this.jobDescription = j; }
    public InterviewType getType() { return type; }
    public void setType(InterviewType t) { this.type = t; }
    public InterviewStatus getStatus() { return status; }
    public void setStatus(InterviewStatus s) { this.status = s; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(LocalDateTime t) { this.scheduledAt = t; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime t) { this.startedAt = t; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime t) { this.completedAt = t; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer d) { this.durationMinutes = d; }
    public Double getTechnicalScore() { return technicalScore; }
    public void setTechnicalScore(Double s) { this.technicalScore = s; }
    public Double getCommunicationScore() { return communicationScore; }
    public void setCommunicationScore(Double s) { this.communicationScore = s; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double s) { this.confidenceScore = s; }
    public Double getProblemSolvingScore() { return problemSolvingScore; }
    public void setProblemSolvingScore(Double s) { this.problemSolvingScore = s; }
    public Double getOverallScore() { return overallScore; }
    public void setOverallScore(Double s) { this.overallScore = s; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String r) { this.recommendation = r; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String f) { this.feedback = f; }
    public boolean isVoiceEnabled() { return voiceEnabled; }
    public void setVoiceEnabled(boolean v) { this.voiceEnabled = v; }
    public String getRecordingFilePath() { return recordingFilePath; }
    public void setRecordingFilePath(String p) { this.recordingFilePath = p; }
    public Long getRecordingSizeBytes() { return recordingSizeBytes; }
    public void setRecordingSizeBytes(Long s) { this.recordingSizeBytes = s; }
    public Integer getRecordingDurationSeconds() { return recordingDurationSeconds; }
    public void setRecordingDurationSeconds(Integer s) { this.recordingDurationSeconds = s; }
    public List<InterviewQuestion> getQuestions() { return questions; }
    public void setQuestions(List<InterviewQuestion> q) { this.questions = q; }
    public List<InterviewRound> getRounds() { return rounds; }
    public void setRounds(List<InterviewRound> r) { this.rounds = r; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime t) { this.createdAt = t; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime t) { this.updatedAt = t; }

    public enum InterviewType { HR, TECHNICAL, CODING, BEHAVIORAL, FULL }
    public enum InterviewStatus { SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED, EXPIRED }
}
