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
@Table(name = "resumes")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @Column(nullable = false)
    private String originalFileName;

    @Column(nullable = false)
    private String storedFileName;

    @Column(nullable = false)
    private String filePath;

    private String fileType;
    private Long fileSize;

    @Column(columnDefinition = "TEXT")
    private String rawText;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resume_skills", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "skill")
    private List<String> skills = new ArrayList<>();

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resume_technologies", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "technology")
    private List<String> technologies = new ArrayList<>();

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resume_strengths", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "strength")
    private List<String> strengths = new ArrayList<>();

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resume_weaknesses", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "weakness")
    private List<String> weaknesses = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String experience;

    @Column(columnDefinition = "TEXT")
    private String projects;

    private Integer yearsOfExperience;
    @Column(name = "\"current_role\"")
    private String currentRole;
    private String educationLevel;

    @Column(columnDefinition = "TEXT")
    private String aiAnalysis;

    @Enumerated(EnumType.STRING)
    private ResumeStatus status = ResumeStatus.PENDING;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime uploadedAt;

    private LocalDateTime analyzedAt;

    public Resume() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public User getCandidate() { return candidate; }
    public void setCandidate(User c) { this.candidate = c; }
    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String n) { this.originalFileName = n; }
    public String getStoredFileName() { return storedFileName; }
    public void setStoredFileName(String n) { this.storedFileName = n; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String p) { this.filePath = p; }
    public String getFileType() { return fileType; }
    public void setFileType(String t) { this.fileType = t; }
    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long s) { this.fileSize = s; }
    public String getRawText() { return rawText; }
    public void setRawText(String t) { this.rawText = t; }
    public String getSummary() { return summary; }
    public void setSummary(String s) { this.summary = s; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> s) { this.skills = s; }
    public List<String> getTechnologies() { return technologies; }
    public void setTechnologies(List<String> t) { this.technologies = t; }
    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> s) { this.strengths = s; }
    public List<String> getWeaknesses() { return weaknesses; }
    public void setWeaknesses(List<String> w) { this.weaknesses = w; }
    public String getExperience() { return experience; }
    public void setExperience(String e) { this.experience = e; }
    public String getProjects() { return projects; }
    public void setProjects(String p) { this.projects = p; }
    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer y) { this.yearsOfExperience = y; }
    public String getCurrentRole() { return currentRole; }
    public void setCurrentRole(String r) { this.currentRole = r; }
    public String getEducationLevel() { return educationLevel; }
    public void setEducationLevel(String e) { this.educationLevel = e; }
    public String getAiAnalysis() { return aiAnalysis; }
    public void setAiAnalysis(String a) { this.aiAnalysis = a; }
    public ResumeStatus getStatus() { return status; }
    public void setStatus(ResumeStatus s) { this.status = s; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime t) { this.uploadedAt = t; }
    public LocalDateTime getAnalyzedAt() { return analyzedAt; }
    public void setAnalyzedAt(LocalDateTime t) { this.analyzedAt = t; }

    public enum ResumeStatus { PENDING, ANALYZING, ANALYZED, FAILED }
}
