package com.interview.application.service;

import com.interview.domain.entity.Interview;
import com.interview.domain.entity.InterviewQuestion;
import com.interview.domain.entity.InterviewRound;
import com.interview.domain.entity.Resume;
import com.interview.domain.repository.InterviewQuestionRepository;
import com.interview.domain.repository.ResumeRepository;
import com.interview.infrastructure.ai.AiService;
import com.interview.infrastructure.ai.ResumeContextBuilder;
import com.interview.infrastructure.ai.ResumeQuestionTemplateBank;
import com.interview.infrastructure.ai.dto.GeneratedQuestion;
import com.interview.infrastructure.ai.dto.QuestionGenerationContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewQuestionGenerationService {

    private final AiService aiService;
    private final InterviewQuestionRepository questionRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeService resumeService;
    private final ResumeQuestionTemplateBank templateBank;
    private final ResumeContextBuilder resumeContextBuilder;

    public int getTargetQuestionCount(Interview.InterviewType type) {
        return switch (type) {
            case HR -> 5;
            case TECHNICAL -> 8;
            case CODING -> 3;
            case BEHAVIORAL -> 5;
            case FULL -> 15;
        };
    }

    public InterviewQuestion generateNextQuestion(Interview interview, Resume resume) {
        Resume analyzedResume = ensureResumeReady(interview, resume);

        List<InterviewQuestion> existing = questionRepository.findByInterviewId(interview.getId());
        int target = getTargetQuestionCount(interview.getType());
        if (existing.size() >= target) {
            return null;
        }

        int nextOrder = existing.size() + 1;
        List<String> previousQuestions = collectBlockedQuestions(interview, existing);

        String lastAnswer = existing.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsAnswered()))
            .max(Comparator.comparingInt(InterviewQuestion::getQuestionOrder))
            .map(InterviewQuestion::getCandidateAnswer)
            .orElse(null);

        String questionType = resolveQuestionType(interview, nextOrder);
        QuestionGenerationContext ctx = QuestionGenerationContext.builder()
            .resume(analyzedResume)
            .interviewType(questionType)
            .jobRole(interview.getJobRole())
            .jobDescription(interview.getJobDescription())
            .previousQuestions(previousQuestions)
            .lastAnswer(lastAnswer)
            .questionNumber(nextOrder)
            .totalQuestions(target)
            .build();

        GeneratedQuestion generated = generateUniqueQuestion(ctx);

        InterviewRound round = resolveRound(interview, nextOrder);
        InterviewQuestion question = InterviewQuestion.builder()
            .interview(interview)
            .round(round)
            .questionText(generated.getQuestionText())
            .expectedAnswer(generated.getExpectedAnswer())
            .type(parseQuestionType(generated.getType()))
            .difficulty(parseDifficulty(generated.getDifficulty()))
            .topic(generated.getTopic())
            .category(generated.getCategory())
            .programmingLanguage(generated.getProgrammingLanguage())
            .questionOrder(nextOrder)
            .isAnswered(false)
            .isSkipped(false)
            .build();

        log.info("Generated resume-based question {} for interview {}: {}",
            nextOrder, interview.getId(), truncate(generated.getQuestionText(), 120));

        return questionRepository.save(question);
    }

    private Resume ensureResumeReady(Interview interview, Resume resume) {
        UUID resumeId = resume != null ? resume.getId()
            : interview.getResume() != null ? interview.getResume().getId() : null;
        Resume analyzed = resumeService.ensureAnalyzedForInterview(resumeId, interview.getCandidate());
        return resumeRepository.findById(analyzed.getId()).orElse(analyzed);
    }

    private List<String> collectBlockedQuestions(Interview interview, List<InterviewQuestion> existing) {
        Set<String> blocked = new LinkedHashSet<>();
        existing.stream()
            .map(InterviewQuestion::getQuestionText)
            .filter(Objects::nonNull)
            .forEach(text -> blocked.add(text.trim()));

        questionRepository.findAllQuestionTextsByCandidateId(interview.getCandidate().getId())
            .stream()
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(text -> !text.isBlank())
            .forEach(blocked::add);

        return new ArrayList<>(blocked);
    }

    private GeneratedQuestion generateUniqueQuestion(QuestionGenerationContext ctx) {
        List<String> blocked = new ArrayList<>(ctx.getPreviousQuestions());

        for (int attempt = 0; attempt < 8; attempt++) {
            QuestionGenerationContext attemptCtx = ctx.toBuilder()
                .previousQuestions(blocked)
                .build();

            GeneratedQuestion generated = aiService.generateNextQuestion(attemptCtx);
            if (!isDuplicate(blocked, generated)) {
                return generated;
            }

            blocked.add(generated.getQuestionText());
            generated = templateBank.build(attemptCtx,
                resumeContextBuilder.primarySkills(attemptCtx),
                attempt + 1);
            if (!isDuplicate(blocked, generated)) {
                return generated;
            }
            blocked.add(generated.getQuestionText());
        }

        return templateBank.build(ctx,
            resumeContextBuilder.primarySkills(ctx),
            ctx.getQuestionNumber() + blocked.size());
    }

    private boolean isDuplicate(List<String> previousQuestions, GeneratedQuestion generated) {
        if (generated == null || generated.getQuestionText() == null) {
            return true;
        }
        String candidate = normalize(generated.getQuestionText());
        for (String previous : previousQuestions) {
            if (previous == null) {
                continue;
            }
            String normalizedPrevious = normalize(previous);
            if (normalizedPrevious.equals(candidate)) {
                return true;
            }
            if (normalizedPrevious.length() > 40 && candidate.length() > 40
                && normalizedPrevious.substring(0, 40).equals(candidate.substring(0, 40))) {
                return true;
            }
        }
        return false;
    }

    private String normalize(String value) {
        return value.trim().toLowerCase().replaceAll("\\s+", " ");
    }

    private String truncate(String value, int max) {
        if (value == null) {
            return "";
        }
        return value.length() <= max ? value : value.substring(0, max) + "...";
    }

    public String resolveQuestionType(Interview interview, int questionOrder) {
        if (interview.getType() != Interview.InterviewType.FULL) {
            return interview.getType().name();
        }
        if (questionOrder <= 4) {
            return InterviewRound.RoundType.HR.name();
        }
        if (questionOrder <= 8) {
            return InterviewRound.RoundType.TECHNICAL.name();
        }
        if (questionOrder <= 12) {
            return InterviewRound.RoundType.CODING.name();
        }
        return InterviewRound.RoundType.BEHAVIORAL.name();
    }

    private InterviewRound resolveRound(Interview interview, int questionOrder) {
        if (interview.getType() != Interview.InterviewType.FULL || interview.getRounds().isEmpty()) {
            return null;
        }
        String type = resolveQuestionType(interview, questionOrder);
        return interview.getRounds().stream()
            .filter(round -> round.getRoundType().name().equals(type))
            .findFirst()
            .orElse(null);
    }

    private InterviewQuestion.QuestionType parseQuestionType(String type) {
        try {
            return InterviewQuestion.QuestionType.valueOf(type.toUpperCase());
        } catch (Exception e) {
            return InterviewQuestion.QuestionType.TECHNICAL;
        }
    }

    private InterviewQuestion.DifficultyLevel parseDifficulty(String difficulty) {
        try {
            return InterviewQuestion.DifficultyLevel.valueOf(difficulty.toUpperCase());
        } catch (Exception e) {
            return InterviewQuestion.DifficultyLevel.MEDIUM;
        }
    }
}
