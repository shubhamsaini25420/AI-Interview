package com.interview.domain.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "interview_reports")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class InterviewReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_id", nullable = false)
    @JsonIgnore
    private Interview interview;

    @Column(columnDefinition = "TEXT")
    private String candidateSummary;

    @Column(columnDefinition = "TEXT")
    private String resumeAnalysisSummary;

    @Column(columnDefinition = "TEXT")
    private String interviewSummary;

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String areasForImprovement;

    @Column(columnDefinition = "TEXT")
    private String recommendation;

    private Double technicalScore;
    private Double communicationScore;
    private Double confidenceScore;
    private Double problemSolvingScore;
    private Double overallScore;

    @Enumerated(EnumType.STRING)
    private RecommendationType recommendationType;

    private String pdfReportPath;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime generatedAt;

    public InterviewReport() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Interview getInterview() { return interview; }
    public void setInterview(Interview i) { this.interview = i; }
    public String getCandidateSummary() { return candidateSummary; }
    public void setCandidateSummary(String s) { this.candidateSummary = s; }
    public String getResumeAnalysisSummary() { return resumeAnalysisSummary; }
    public void setResumeAnalysisSummary(String s) { this.resumeAnalysisSummary = s; }
    public String getInterviewSummary() { return interviewSummary; }
    public void setInterviewSummary(String s) { this.interviewSummary = s; }
    public String getStrengths() { return strengths; }
    public void setStrengths(String s) { this.strengths = s; }
    public String getAreasForImprovement() { return areasForImprovement; }
    public void setAreasForImprovement(String a) { this.areasForImprovement = a; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String r) { this.recommendation = r; }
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
    public RecommendationType getRecommendationType() { return recommendationType; }
    public void setRecommendationType(RecommendationType r) { this.recommendationType = r; }
    public String getPdfReportPath() { return pdfReportPath; }
    public void setPdfReportPath(String p) { this.pdfReportPath = p; }
    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime t) { this.generatedAt = t; }

    public enum RecommendationType {
        STRONGLY_RECOMMEND, RECOMMEND, NEUTRAL, NOT_RECOMMEND, STRONGLY_NOT_RECOMMEND
    }
}
