package com.interview.application.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Size;

public class SubmitAnswerRequest {
    private String answer;
    private String voiceTranscript;
    private String codeSubmission;
    private String programmingLanguage;
    private Long answerDurationSeconds;
    private boolean skipped;

    @AssertTrue(message = "At least one of answer, voiceTranscript, or codeSubmission must be provided")
    public boolean isAnswerProvided() {
        return skipped || hasText(answer) || hasText(voiceTranscript) || hasText(codeSubmission);
    }

    @Size(max = 50000, message = "Answer must not exceed 50000 characters")
    public String getAnswer() { return answer; }
    public void setAnswer(String v) { this.answer = v; }

    @Size(max = 50000, message = "Voice transcript must not exceed 50000 characters")
    public String getVoiceTranscript() { return voiceTranscript; }
    public void setVoiceTranscript(String v) { this.voiceTranscript = v; }

    @Size(max = 100000, message = "Code submission must not exceed 100000 characters")
    public String getCodeSubmission() { return codeSubmission; }
    public void setCodeSubmission(String v) { this.codeSubmission = v; }

    @Size(max = 50, message = "Programming language must not exceed 50 characters")
    public String getProgrammingLanguage() { return programmingLanguage; }
    public void setProgrammingLanguage(String v) { this.programmingLanguage = v; }

    public Long getAnswerDurationSeconds() { return answerDurationSeconds; }
    public void setAnswerDurationSeconds(Long v) { this.answerDurationSeconds = v; }

    public boolean isSkipped() { return skipped; }
    public void setSkipped(boolean skipped) { this.skipped = skipped; }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
