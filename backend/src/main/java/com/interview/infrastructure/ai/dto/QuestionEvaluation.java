package com.interview.infrastructure.ai.dto;

public class QuestionEvaluation {
    private int score;
    private String evaluation;
    private String strengths;
    private String improvements;
    private boolean isCorrect;

    public QuestionEvaluation() {}

    public int getScore() { return score; }
    public void setScore(int v) { this.score = v; }
    public String getEvaluation() { return evaluation; }
    public void setEvaluation(String v) { this.evaluation = v; }
    public String getStrengths() { return strengths; }
    public void setStrengths(String v) { this.strengths = v; }
    public String getImprovements() { return improvements; }
    public void setImprovements(String v) { this.improvements = v; }
    public boolean isCorrect() { return isCorrect; }
    public void setCorrect(boolean v) { this.isCorrect = v; }
}
