package com.interview.api.controller;

import com.interview.application.dto.response.ApiResponse;
import com.interview.application.dto.response.DashboardStatsResponse;
import com.interview.application.dto.response.InterviewResponse;
import com.interview.application.dto.response.UserResponse;
import com.interview.application.service.AuditLogService;
import com.interview.application.service.InterviewService;
import com.interview.domain.entity.AuditLog;
import com.interview.domain.entity.Interview;
import com.interview.domain.entity.User;
import com.interview.domain.repository.InterviewRepository;
import com.interview.domain.repository.ResumeRepository;
import com.interview.domain.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin", description = "Admin dashboard and management")
public class AdminController {

    private final UserRepository userRepository;
    private final InterviewRepository interviewRepository;
    private final ResumeRepository resumeRepository;
    private final InterviewService interviewService;
    private final AuditLogService auditLogService;

    @GetMapping("/dashboard/stats")
    @Operation(summary = "Get admin dashboard statistics")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        LocalDateTime weekAgo = LocalDateTime.now().minusWeeks(1);

        long totalCandidates = userRepository.countActiveByRole(User.UserRole.CANDIDATE);
        long totalInterviews = interviewRepository.count();
        long completed = interviewRepository.countByStatus(Interview.InterviewStatus.COMPLETED);
        long scheduled = interviewRepository.countByStatus(Interview.InterviewStatus.SCHEDULED);
        long inProgress = interviewRepository.countByStatus(Interview.InterviewStatus.IN_PROGRESS);
        long totalResumes = resumeRepository.count();
        long newCandidates = userRepository.countRegisteredSince(weekAgo);
        long weeklyInterviews = interviewRepository.countCreatedSince(weekAgo);

        // Get recent interviews
        Page<Interview> recentPage = interviewRepository.findAll(
            PageRequest.of(0, 5, Sort.by("createdAt").descending()));

        List<DashboardStatsResponse.RecentInterviewSummary> recentInterviews = new ArrayList<>();
        recentPage.forEach(i -> recentInterviews.add(
            DashboardStatsResponse.RecentInterviewSummary.builder()
                .id(i.getId().toString())
                .candidateName(i.getCandidate().getFullName())
                .type(i.getType().name())
                .status(i.getStatus().name())
                .overallScore(i.getOverallScore())
                .createdAt(i.getCreatedAt() != null ? i.getCreatedAt().toString() : null)
                .build()
        ));

        // Interview type breakdown
        List<Map<String, Object>> typeBreakdown = new ArrayList<>();
        for (Interview.InterviewType type : Interview.InterviewType.values()) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", type.name());
            entry.put("count", interviewRepository.findByType(type,
                PageRequest.of(0, 1)).getTotalElements());
            typeBreakdown.add(entry);
        }

        Double averageScore = interviewRepository.getAverageOverallScore();

        DashboardStatsResponse stats = DashboardStatsResponse.builder()
            .totalCandidates(totalCandidates)
            .totalInterviews(totalInterviews)
            .completedInterviews(completed)
            .scheduledInterviews(scheduled)
            .inProgressInterviews(inProgress)
            .totalResumes(totalResumes)
            .averageScore(averageScore != null ? averageScore : 0.0)
            .newCandidatesThisWeek(newCandidates)
            .interviewsThisWeek(weeklyInterviews)
            .recentInterviews(recentInterviews)
            .interviewTypeBreakdown(typeBreakdown)
            .build();

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    @Operation(summary = "Get all users")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getAllUsers(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
            userRepository.findAll(pageable).map(UserResponse::from)));
    }

    @GetMapping("/interviews")
    @Operation(summary = "Get all interviews")
    public ResponseEntity<ApiResponse<Page<InterviewResponse>>> getAllInterviews(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(interviewService.getAllInterviews(pageable)));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Get audit logs")
    public ResponseEntity<ApiResponse<Page<AuditLog>>> getAuditLogs(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(auditLogService.getAuditLogs(pageable)));
    }

    @PutMapping("/users/{id}/toggle-status")
    @Operation(summary = "Enable/disable user account")
    public ResponseEntity<ApiResponse<UserResponse>> toggleUserStatus(@PathVariable java.util.UUID id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setEnabled(!user.isEnabled());
        user = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success(
            (user.isEnabled() ? "User enabled" : "User disabled"), UserResponse.from(user)));
    }
}
