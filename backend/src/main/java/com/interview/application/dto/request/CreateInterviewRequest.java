package com.interview.application.dto.request;

import com.interview.domain.entity.Interview;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.UUID;

public class CreateInterviewRequest {
    @NotBlank private String title;
    @NotNull private Interview.InterviewType type;
    private String jobRole;
    private String jobDescription;
    private UUID resumeId;
    private LocalDateTime scheduledAt;
    private boolean voiceEnabled = false;

    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public Interview.InterviewType getType() { return type; }
    public void setType(Interview.InterviewType v) { this.type = v; }
    public String getJobRole() { return jobRole; }
    public void setJobRole(String v) { this.jobRole = v; }
    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String v) { this.jobDescription = v; }
    public UUID getResumeId() { return resumeId; }
    public void setResumeId(UUID v) { this.resumeId = v; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(LocalDateTime v) { this.scheduledAt = v; }
    public boolean isVoiceEnabled() { return voiceEnabled; }
    public void setVoiceEnabled(boolean v) { this.voiceEnabled = v; }
}
