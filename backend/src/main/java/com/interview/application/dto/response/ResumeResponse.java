package com.interview.application.dto.response;

import com.interview.domain.entity.Resume;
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
public class ResumeResponse {
    private UUID id;
    private UUID candidateId;
    private String originalFileName;
    private String fileType;
    private Long fileSize;
    private String summary;
    private List<String> skills;
    private List<String> technologies;
    private List<String> strengths;
    private List<String> weaknesses;
    private String experience;
    private String projects;
    private Integer yearsOfExperience;
    private String currentRole;
    private String educationLevel;
    private String aiAnalysis;
    private Resume.ResumeStatus status;
    private LocalDateTime uploadedAt;
    private LocalDateTime analyzedAt;
}
