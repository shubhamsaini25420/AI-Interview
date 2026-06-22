package com.interview.application.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalCandidates;
    private long totalInterviews;
    private long completedInterviews;
    private long scheduledInterviews;
    private long inProgressInterviews;
    private long totalResumes;
    private double averageScore;
    private long newCandidatesThisWeek;
    private long interviewsThisWeek;
    private List<Map<String, Object>> interviewTrend;
    private List<Map<String, Object>> scoreDistribution;
    private List<Map<String, Object>> interviewTypeBreakdown;
    private List<RecentInterviewSummary> recentInterviews;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentInterviewSummary {
        private String id;
        private String candidateName;
        private String type;
        private String status;
        private Double overallScore;
        private String createdAt;
    }
}
