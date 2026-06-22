package com.interview.application.dto.response;

import com.interview.domain.entity.InterviewRound;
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
public class InterviewRoundResponse {
    private UUID id;
    private InterviewRound.RoundType roundType;
    private Integer roundOrder;
    private InterviewRound.RoundStatus status;
    private Double roundScore;
    private String roundSummary;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private int questionCount;
}
