package com.interview.application.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodeExecutionResponse {
    private boolean success;
    private String output;
    private String error;
    private Long executionTimeMs;
    private String language;
    private boolean testCasesPassed;
    private int testCasesTotal;
    private int testCasesPassedCount;
    private String status; // ACCEPTED, WRONG_ANSWER, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, COMPILATION_ERROR
}
