package com.interview.infrastructure.ai.dto;

import com.interview.domain.entity.Resume;
import lombok.Builder;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder(toBuilder = true)
public class QuestionGenerationContext {
    private Resume resume;
    private String interviewType;
    private String jobRole;
    private String jobDescription;
    @Builder.Default
    private List<String> previousQuestions = new ArrayList<>();
    private String lastAnswer;
    private int questionNumber;
    private int totalQuestions;
}
