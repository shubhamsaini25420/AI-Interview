package com.interview.application.service;

import com.interview.application.dto.request.CreateInterviewRequest;
import com.interview.application.dto.request.SubmitAnswerRequest;
import com.interview.application.dto.response.InterviewResponse;
import com.interview.application.dto.response.InterviewRoundResponse;
import com.interview.application.dto.response.QuestionResponse;
import com.interview.domain.entity.*;
import com.interview.domain.repository.*;
import com.interview.infrastructure.ai.AiService;
import com.interview.infrastructure.ai.dto.QuestionEvaluation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewRoundRepository roundRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final AiService aiService;
    private final AuditLogService auditLogService;
    private final InterviewQuestionGenerationService questionGenerationService;
    private final ResumeService resumeService;

    @Transactional
    public InterviewResponse createInterview(CreateInterviewRequest request, String userEmail) {
        User candidate = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Resume resume = resumeService.ensureAnalyzedForInterview(request.getResumeId(), candidate);

        Interview interview = Interview.builder()
            .candidate(candidate)
            .resume(resume)
            .title(request.getTitle())
            .type(request.getType())
            .jobRole(request.getJobRole())
            .jobDescription(request.getJobDescription())
            .scheduledAt(request.getScheduledAt())
            .voiceEnabled(request.isVoiceEnabled())
            .status(Interview.InterviewStatus.SCHEDULED)
            .build();

        interview = interviewRepository.save(interview);

        if (request.getType() == Interview.InterviewType.FULL) {
            createRoundsForFullInterview(interview);
        }

        // Generate the first resume-based question dynamically; others are created after each answer.
        questionGenerationService.generateNextQuestion(interview, resume);

        auditLogService.log(candidate.getId(), userEmail, "INTERVIEW_CREATED",
            "Interview", interview.getId().toString(), "Type: " + request.getType());

        return mapToResponse(interviewRepository.findById(interview.getId()).orElse(interview));
    }

    @Transactional
    public InterviewResponse startInterview(UUID interviewId, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);

        if (interview.getStatus() == Interview.InterviewStatus.IN_PROGRESS) {
            return mapToResponse(interview);
        }

        interview.setStatus(Interview.InterviewStatus.IN_PROGRESS);
        interview.setStartedAt(LocalDateTime.now());
        interview = interviewRepository.save(interview);

        // Start first round if FULL interview
        if (interview.getType() == Interview.InterviewType.FULL && !interview.getRounds().isEmpty()) {
            InterviewRound firstRound = interview.getRounds().stream()
                .min(Comparator.comparingInt(InterviewRound::getRoundOrder))
                .orElse(null);
            if (firstRound != null) {
                firstRound.setStatus(InterviewRound.RoundStatus.IN_PROGRESS);
                firstRound.setStartedAt(LocalDateTime.now());
            }
        }

        auditLogService.log(interview.getCandidate().getId(), userEmail,
            "INTERVIEW_STARTED", "Interview", interviewId.toString(), null);

        if (questionRepository.findByInterviewId(interviewId).isEmpty()) {
            questionGenerationService.generateNextQuestion(interview, interview.getResume());
        }

        return mapToResponse(interview);
    }

    @Transactional
    public QuestionResponse getCurrentQuestion(UUID interviewId, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);
        InterviewQuestion question = ensureNextUnansweredQuestion(interview);

        if (question == null) {
            return QuestionResponse.builder().isLast(true).build();
        }

        return mapToQuestionResponse(question, isLastRemainingQuestion(interview), interview.getStatus());
    }

    @Transactional
    public QuestionResponse submitAnswer(UUID interviewId, UUID questionId,
                                         SubmitAnswerRequest request, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);
        InterviewQuestion question = questionRepository.findById(questionId)
            .orElseThrow(() -> new IllegalArgumentException("Question not found"));

        if (!question.getInterview().getId().equals(interviewId)) {
            throw new SecurityException("Access denied");
        }
        if (Boolean.TRUE.equals(question.getIsAnswered())) {
            throw new IllegalArgumentException("Question has already been answered");
        }
        if (interview.getStatus() != Interview.InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("Interview is not in progress");
        }

        // Save answer or mark skipped — skipped questions get score 0 and no AI evaluation
        if (isSkippedRequest(request)) {
            question.setIsSkipped(true);
            question.setIsAnswered(true);
            question.setCandidateAnswer(null);
            question.setAnswerDurationSeconds(request.getAnswerDurationSeconds());
            question.setScore(0);
            question.setAiEvaluation("Question skipped by candidate. Not evaluated.");
        } else {
            String answer = request.getAnswer();
            if (request.getVoiceTranscript() != null && !request.getVoiceTranscript().isBlank()) {
                answer = request.getVoiceTranscript();
                question.setVoiceTranscript(request.getVoiceTranscript());
            }
            if (request.getCodeSubmission() != null && !request.getCodeSubmission().isBlank()) {
                question.setCodeSubmission(request.getCodeSubmission());
                question.setProgrammingLanguage(request.getProgrammingLanguage());
                answer = "Code submission: " + request.getCodeSubmission();
            }

            question.setCandidateAnswer(answer);
            question.setAnswerDurationSeconds(request.getAnswerDurationSeconds());
            question.setIsAnswered(true);
            question.setIsSkipped(false);

            try {
                QuestionEvaluation evaluation = aiService.evaluateAnswer(
                    question.getQuestionText(), answer,
                    question.getType() != null ? question.getType().name() : "GENERAL"
                );
                question.setScore(evaluation.getScore());
                question.setAiEvaluation(evaluation.getEvaluation());
            } catch (Exception e) {
                log.warn("AI evaluation failed for question {}: {}", questionId, e.getMessage());
                question.setScore(0);
                question.setAiEvaluation("Answer recorded. AI evaluation unavailable.");
            }
        }

        questionRepository.save(question);
        questionRepository.flush();

        InterviewQuestion next = resolveNextQuestionAfterSubmit(interview);
        if (next == null) {
            completeInterview(interview);
            return QuestionResponse.builder().isLast(true).build();
        }

        return mapToQuestionResponse(next, isLastRemainingQuestion(interview), interview.getStatus());
    }

    private InterviewQuestion ensureNextUnansweredQuestion(Interview interview) {
        List<InterviewQuestion> unanswered = questionRepository.findUnansweredQuestions(interview.getId());
        if (!unanswered.isEmpty()) {
            return unanswered.get(0);
        }

        int target = questionGenerationService.getTargetQuestionCount(interview.getType());
        long existing = questionRepository.findByInterviewId(interview.getId()).size();
        if (existing >= target) {
            return null;
        }

        return questionGenerationService.generateNextQuestion(interview, interview.getResume());
    }

    private InterviewQuestion resolveNextQuestionAfterSubmit(Interview interview) {
        List<InterviewQuestion> remaining = questionRepository.findUnansweredQuestions(interview.getId());
        if (!remaining.isEmpty()) {
            return remaining.get(0);
        }

        int target = questionGenerationService.getTargetQuestionCount(interview.getType());
        long answered = questionRepository.countAnsweredQuestions(interview.getId());
        if (answered >= target) {
            return null;
        }

        return questionGenerationService.generateNextQuestion(interview, interview.getResume());
    }

    private boolean isLastRemainingQuestion(Interview interview) {
        int target = questionGenerationService.getTargetQuestionCount(interview.getType());
        long answered = questionRepository.countAnsweredQuestions(interview.getId());
        long unanswered = questionRepository.findUnansweredQuestions(interview.getId()).size();
        return unanswered <= 1 && (answered + unanswered) >= target;
    }

    @Transactional
    public InterviewResponse completeInterview(Interview interview) {
        List<InterviewQuestion> questions = questionRepository.findByInterviewId(interview.getId());
        List<InterviewQuestion> evaluated = questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsAnswered()))
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .filter(q -> q.getScore() != null)
            .collect(Collectors.toList());

        long skippedCount = questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsSkipped()))
            .count();

        if (evaluated.isEmpty()) {
            interview.setOverallScore(0.0);
            interview.setTechnicalScore(0.0);
            interview.setCommunicationScore(0.0);
            interview.setConfidenceScore(0.0);
            interview.setProblemSolvingScore(0.0);
            interview.setFeedback(skippedCount > 0
                ? "Interview incomplete — all questions were skipped. No score awarded."
                : "Interview incomplete — no answers were submitted.");
        } else {
            double avgScore = evaluated.stream()
                .mapToInt(InterviewQuestion::getScore).average().orElse(0);

            interview.setOverallScore(avgScore);
            interview.setTechnicalScore(calculateScoreByType(evaluated, "TECHNICAL"));
            interview.setCommunicationScore(calculateScoreByType(evaluated, "BEHAVIORAL"));
            interview.setConfidenceScore(avgScore * 0.9);
            interview.setProblemSolvingScore(calculateScoreByType(evaluated, "CODING"));

            if (skippedCount > 0) {
                interview.setFeedback(String.format(
                    "Completed with %d answered and %d skipped question(s). Score based on answered questions only.",
                    evaluated.size(), skippedCount));
            }
        }

        interview.setStatus(Interview.InterviewStatus.COMPLETED);
        interview.setCompletedAt(LocalDateTime.now());
        if (interview.getStartedAt() != null) {
            long mins = java.time.Duration.between(interview.getStartedAt(), interview.getCompletedAt()).toMinutes();
            interview.setDurationMinutes((int) mins);
        }

        interview = interviewRepository.save(interview);
        log.info("Interview completed: {}, Score: {}", interview.getId(), interview.getOverallScore());

        auditLogService.log(interview.getCandidate().getId(),
            interview.getCandidate().getEmail(), "INTERVIEW_COMPLETED",
            "Interview", interview.getId().toString(),
            "Score: " + interview.getOverallScore());

        return mapToResponse(interview);
    }

    @Transactional(readOnly = true)
    public Page<InterviewResponse> getCandidateInterviews(String userEmail, Pageable pageable) {
        User candidate = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return interviewRepository.findByCandidate(candidate, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<InterviewResponse> getAllInterviews(Pageable pageable) {
        return interviewRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public InterviewResponse getInterview(UUID interviewId, String userEmail) {
        return mapToResponse(getInterviewForUser(interviewId, userEmail));
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getInterviewQuestions(UUID interviewId, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);
        return questionRepository.findByInterviewId(interviewId)
            .stream()
            .map(q -> mapToQuestionResponse(q, false, interview.getStatus()))
            .collect(Collectors.toList());
    }

    private void createRoundsForFullInterview(Interview interview) {
        List<InterviewRound.RoundType> roundTypes = List.of(
            InterviewRound.RoundType.HR,
            InterviewRound.RoundType.TECHNICAL,
            InterviewRound.RoundType.CODING,
            InterviewRound.RoundType.BEHAVIORAL
        );

        for (int i = 0; i < roundTypes.size(); i++) {
            InterviewRound round = InterviewRound.builder()
                .interview(interview)
                .roundType(roundTypes.get(i))
                .roundOrder(i + 1)
                .status(InterviewRound.RoundStatus.PENDING)
                .build();
            roundRepository.save(round);
        }
    }

    private Interview getInterviewForUser(UUID interviewId, String userEmail) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new IllegalArgumentException("Interview not found"));

        User user = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getRole() != User.UserRole.ADMIN &&
            !interview.getCandidate().getEmail().equalsIgnoreCase(userEmail)) {
            throw new SecurityException("Access denied");
        }
        return interview;
    }

    private double calculateScoreByType(List<InterviewQuestion> questions, String type) {
        return questions.stream()
            .filter(q -> q.getType() != null && q.getType().name().equals(type) && q.getScore() != null)
            .mapToInt(InterviewQuestion::getScore)
            .average()
            .orElse(0);
    }

    private boolean isSkippedRequest(SubmitAnswerRequest request) {
        if (request.isSkipped()) {
            return true;
        }
        String answer = request.getAnswer();
        return answer != null && answer.trim().equalsIgnoreCase("SKIPPED");
    }

    public InterviewResponse mapToResponse(Interview interview) {
        List<InterviewRoundResponse> rounds = interview.getRounds().stream()
            .map(r -> InterviewRoundResponse.builder()
                .id(r.getId())
                .roundType(r.getRoundType())
                .roundOrder(r.getRoundOrder())
                .status(r.getStatus())
                .roundScore(r.getRoundScore())
                .roundSummary(r.getRoundSummary())
                .startedAt(r.getStartedAt())
                .completedAt(r.getCompletedAt())
                .questionCount(r.getQuestions().size())
                .build())
            .collect(Collectors.toList());

        long answered = interview.getQuestions().stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsAnswered()))
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .count();

        return InterviewResponse.builder()
            .id(interview.getId())
            .candidateId(interview.getCandidate().getId())
            .candidateName(interview.getCandidate().getFullName())
            .resumeId(interview.getResume() != null ? interview.getResume().getId() : null)
            .title(interview.getTitle())
            .jobRole(interview.getJobRole())
            .jobDescription(interview.getJobDescription())
            .type(interview.getType())
            .status(interview.getStatus())
            .scheduledAt(interview.getScheduledAt())
            .startedAt(interview.getStartedAt())
            .completedAt(interview.getCompletedAt())
            .durationMinutes(interview.getDurationMinutes())
            .technicalScore(interview.getTechnicalScore())
            .communicationScore(interview.getCommunicationScore())
            .confidenceScore(interview.getConfidenceScore())
            .problemSolvingScore(interview.getProblemSolvingScore())
            .overallScore(interview.getOverallScore())
            .recommendation(interview.getRecommendation())
            .feedback(interview.getFeedback())
            .voiceEnabled(interview.isVoiceEnabled())
            .hasRecording(interview.getRecordingFilePath() != null)
            .recordingSizeBytes(interview.getRecordingSizeBytes())
            .recordingDurationSeconds(interview.getRecordingDurationSeconds())
            .totalQuestions(questionGenerationService.getTargetQuestionCount(interview.getType()))
            .answeredQuestions((int) answered)
            .rounds(rounds)
            .createdAt(interview.getCreatedAt())
            .build();
    }

    private QuestionResponse mapToQuestionResponse(InterviewQuestion q, boolean isLast,
                                                    Interview.InterviewStatus interviewStatus) {
        boolean revealAnswers = interviewStatus == Interview.InterviewStatus.COMPLETED;
        return QuestionResponse.builder()
            .id(q.getId())
            .interviewId(q.getInterview().getId())
            .roundId(q.getRound() != null ? q.getRound().getId() : null)
            .questionText(q.getQuestionText())
            .candidateAnswer(revealAnswers ? q.getCandidateAnswer() : null)
            .aiEvaluation(revealAnswers ? q.getAiEvaluation() : null)
            .score(revealAnswers ? q.getScore() : null)
            .questionOrder(q.getQuestionOrder())
            .type(q.getType())
            .difficulty(q.getDifficulty())
            .topic(q.getTopic())
            .category(q.getCategory())
            .isAnswered(q.getIsAnswered())
            .isSkipped(q.getIsSkipped())
            .programmingLanguage(q.getProgrammingLanguage())
            .codeExecutionResult(q.getCodeExecutionResult())
            .testCasesPassed(q.getTestCasesPassed())
            .testCasesTotal(q.getTestCasesTotal())
            .testCasesPassed2(q.getTestCasesPassed2())
            .starterCode(resolveStarterCode(q))
            .isLast(isLast)
            .build();
    }

    private String resolveStarterCode(InterviewQuestion q) {
        if (q.getType() != InterviewQuestion.QuestionType.CODING) {
            return null;
        }
        String lang = q.getProgrammingLanguage() != null ? q.getProgrammingLanguage().toLowerCase() : "java";
        return switch (lang) {
            case "python" -> "# Write your solution here\n\ndef solve():\n    pass\n";
            case "javascript", "js" -> "// Write your solution here\n\nfunction solve() {\n  \n}\n";
            default -> "public class Solution {\n    // Write your solution here\n\n    public static void main(String[] args) {\n        \n    }\n}\n";
        };
    }
}
