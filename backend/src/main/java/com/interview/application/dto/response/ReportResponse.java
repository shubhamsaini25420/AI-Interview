package com.interview.application.dto.response;

import com.interview.domain.entity.InterviewReport;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {
    private UUID id;
    private UUID interviewId;
    private String candidateSummary;
    private String resumeAnalysisSummary;
    private String interviewSummary;
    private String strengths;
    private String areasForImprovement;
    private String recommendation;
    private Double technicalScore;
    private Double communicationScore;
    private Double confidenceScore;
    private Double problemSolvingScore;
    private Double overallScore;
    private InterviewReport.RecommendationType recommendationType;
    private LocalDateTime generatedAt;
    private boolean pdfAvailable;
    private int totalQuestions;
    private int answeredQuestions;
    private int skippedQuestions;
    private String completionStatus;
}
