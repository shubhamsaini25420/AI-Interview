package com.interview.application.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.interview.domain.entity.InterviewQuestion;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionResponse {
    private UUID id;
    private UUID interviewId;
    private UUID roundId;
    private String questionText;
    private String candidateAnswer;
    private String aiEvaluation;
    private Integer score;
    private Integer questionOrder;
    private InterviewQuestion.QuestionType type;
    private InterviewQuestion.DifficultyLevel difficulty;
    private String topic;
    private String category;
    private Boolean isAnswered;
    private Boolean isSkipped;
    private String programmingLanguage;
    private String codeExecutionResult;
    private Boolean testCasesPassed;
    private Integer testCasesTotal;
    private Integer testCasesPassed2;
    private String starterCode;

    @JsonProperty("isLast")
    private boolean isLast;
}
