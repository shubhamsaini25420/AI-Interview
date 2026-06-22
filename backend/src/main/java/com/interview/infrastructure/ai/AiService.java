package com.interview.infrastructure.ai;

import com.interview.domain.entity.Resume;
import com.interview.infrastructure.ai.dto.GeneratedQuestion;
import com.interview.infrastructure.ai.dto.QuestionEvaluation;
import com.interview.infrastructure.ai.dto.QuestionGenerationContext;
import com.interview.infrastructure.ai.dto.ResumeAnalysis;

import java.util.List;

public interface AiService {
    ResumeAnalysis analyzeResume(String resumeText);

    List<GeneratedQuestion> generateInterviewQuestions(QuestionGenerationContext context, int count);

    GeneratedQuestion generateNextQuestion(QuestionGenerationContext context);

    /** @deprecated Use {@link #generateInterviewQuestions(QuestionGenerationContext, int)} */
    default List<GeneratedQuestion> generateInterviewQuestions(Resume resume, String interviewType, int count) {
        return generateInterviewQuestions(QuestionGenerationContext.builder()
            .resume(resume)
            .interviewType(interviewType)
            .questionNumber(1)
            .totalQuestions(count)
            .build(), count);
    }

    /** @deprecated Use {@link #generateNextQuestion(QuestionGenerationContext)} */
    default GeneratedQuestion generateNextQuestion(Resume resume, String interviewType,
                                                     List<String> previousQuestions, String lastAnswer) {
        return generateNextQuestion(QuestionGenerationContext.builder()
            .resume(resume)
            .interviewType(interviewType)
            .previousQuestions(previousQuestions)
            .lastAnswer(lastAnswer)
            .questionNumber(previousQuestions != null ? previousQuestions.size() + 1 : 1)
            .totalQuestions(Math.max(5, previousQuestions != null ? previousQuestions.size() + 1 : 5))
            .build());
    }

    QuestionEvaluation evaluateAnswer(String question, String answer, String questionType);

    String generateInterviewSummary(String interviewTranscript, String candidateName);

    String generateFinalRecommendation(double overallScore, String strengths, String weaknesses);
}
