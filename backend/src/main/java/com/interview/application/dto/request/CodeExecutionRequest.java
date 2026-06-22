package com.interview.application.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CodeExecutionRequest {
    @NotBlank private String code;
    @NotBlank private String language;
    private String stdin;
    private String questionId;

    public String getCode() { return code; }
    public void setCode(String v) { this.code = v; }
    public String getLanguage() { return language; }
    public void setLanguage(String v) { this.language = v; }
    public String getStdin() { return stdin; }
    public void setStdin(String v) { this.stdin = v; }
    public String getQuestionId() { return questionId; }
    public void setQuestionId(String v) { this.questionId = v; }
}
