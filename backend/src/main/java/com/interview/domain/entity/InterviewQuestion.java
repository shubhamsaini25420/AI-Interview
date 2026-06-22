package com.interview.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "interview_questions")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class InterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_id", nullable = false)
    private Interview interview;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "round_id")
    private InterviewRound round;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(columnDefinition = "TEXT")
    private String candidateAnswer;

    @Column(columnDefinition = "TEXT")
    private String expectedAnswer;

    @Column(columnDefinition = "TEXT")
    private String aiEvaluation;

    private Integer score;

    @Column(nullable = false)
    private Integer questionOrder;

    @Enumerated(EnumType.STRING)
    private QuestionType type;

    @Enumerated(EnumType.STRING)
    private DifficultyLevel difficulty;

    private String topic;
    private String category;
    private Boolean isAnswered;
    private Boolean isSkipped;
    private Long answerDurationSeconds;

    @Column(columnDefinition = "TEXT")
    private String codeSubmission;

    private String programmingLanguage;

    @Column(columnDefinition = "TEXT")
    private String codeExecutionResult;

    private Boolean testCasesPassed;
    private Integer testCasesTotal;
    private Integer testCasesPassed2;

    @Column(columnDefinition = "TEXT")
    private String voiceTranscript;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public InterviewQuestion() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Interview getInterview() { return interview; }
    public void setInterview(Interview i) { this.interview = i; }
    public InterviewRound getRound() { return round; }
    public void setRound(InterviewRound r) { this.round = r; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String t) { this.questionText = t; }
    public String getCandidateAnswer() { return candidateAnswer; }
    public void setCandidateAnswer(String a) { this.candidateAnswer = a; }
    public String getExpectedAnswer() { return expectedAnswer; }
    public void setExpectedAnswer(String a) { this.expectedAnswer = a; }
    public String getAiEvaluation() { return aiEvaluation; }
    public void setAiEvaluation(String e) { this.aiEvaluation = e; }
    public Integer getScore() { return score; }
    public void setScore(Integer s) { this.score = s; }
    public Integer getQuestionOrder() { return questionOrder; }
    public void setQuestionOrder(Integer o) { this.questionOrder = o; }
    public QuestionType getType() { return type; }
    public void setType(QuestionType t) { this.type = t; }
    public DifficultyLevel getDifficulty() { return difficulty; }
    public void setDifficulty(DifficultyLevel d) { this.difficulty = d; }
    public String getTopic() { return topic; }
    public void setTopic(String t) { this.topic = t; }
    public String getCategory() { return category; }
    public void setCategory(String c) { this.category = c; }
    public Boolean getIsAnswered() { return isAnswered; }
    public void setIsAnswered(Boolean a) { this.isAnswered = a; }
    public Boolean getIsSkipped() { return isSkipped; }
    public void setIsSkipped(Boolean s) { this.isSkipped = s; }
    public Long getAnswerDurationSeconds() { return answerDurationSeconds; }
    public void setAnswerDurationSeconds(Long d) { this.answerDurationSeconds = d; }
    public String getCodeSubmission() { return codeSubmission; }
    public void setCodeSubmission(String c) { this.codeSubmission = c; }
    public String getProgrammingLanguage() { return programmingLanguage; }
    public void setProgrammingLanguage(String l) { this.programmingLanguage = l; }
    public String getCodeExecutionResult() { return codeExecutionResult; }
    public void setCodeExecutionResult(String r) { this.codeExecutionResult = r; }
    public Boolean getTestCasesPassed() { return testCasesPassed; }
    public void setTestCasesPassed(Boolean t) { this.testCasesPassed = t; }
    public Integer getTestCasesTotal() { return testCasesTotal; }
    public void setTestCasesTotal(Integer t) { this.testCasesTotal = t; }
    public Integer getTestCasesPassed2() { return testCasesPassed2; }
    public void setTestCasesPassed2(Integer t) { this.testCasesPassed2 = t; }
    public String getVoiceTranscript() { return voiceTranscript; }
    public void setVoiceTranscript(String v) { this.voiceTranscript = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime t) { this.createdAt = t; }

    public enum QuestionType { BEHAVIORAL, TECHNICAL, CODING, HR, SITUATIONAL }
    public enum DifficultyLevel { EASY, MEDIUM, HARD }
}
