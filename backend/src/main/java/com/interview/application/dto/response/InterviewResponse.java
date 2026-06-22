package com.interview.application.dto.response;

import com.interview.domain.entity.Interview;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewResponse {
    private UUID id;
    private UUID candidateId;
    private String candidateName;
    private UUID resumeId;
    private String title;
    private String jobRole;
    private String jobDescription;
    private Interview.InterviewType type;
    private Interview.InterviewStatus status;
    private LocalDateTime scheduledAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer durationMinutes;
    private Double technicalScore;
    private Double communicationScore;
    private Double confidenceScore;
    private Double problemSolvingScore;
    private Double overallScore;
    private String recommendation;
    private String feedback;
    private boolean voiceEnabled;
    private int totalQuestions;
    private int answeredQuestions;
    private boolean hasRecording;
    private Long recordingSizeBytes;
    private Integer recordingDurationSeconds;
    private List<InterviewRoundResponse> rounds;
    private LocalDateTime createdAt;
}
