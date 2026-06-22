package com.interview.infrastructure.ai.dto;

public class GeneratedQuestion {
    private String questionText;
    private String expectedAnswer;
    private String type;
    private String difficulty;
    private String topic;
    private String category;
    private String programmingLanguage;
    private String starterCode;
    private String testCases;

    public GeneratedQuestion() {}

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String v) { this.questionText = v; }
    public String getExpectedAnswer() { return expectedAnswer; }
    public void setExpectedAnswer(String v) { this.expectedAnswer = v; }
    public String getType() { return type; }
    public void setType(String v) { this.type = v; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String v) { this.difficulty = v; }
    public String getTopic() { return topic; }
    public void setTopic(String v) { this.topic = v; }
    public String getCategory() { return category; }
    public void setCategory(String v) { this.category = v; }
    public String getProgrammingLanguage() { return programmingLanguage; }
    public void setProgrammingLanguage(String v) { this.programmingLanguage = v; }
    public String getStarterCode() { return starterCode; }
    public void setStarterCode(String v) { this.starterCode = v; }
    public String getTestCases() { return testCases; }
    public void setTestCases(String v) { this.testCases = v; }
}
