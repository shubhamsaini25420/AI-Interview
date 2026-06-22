package com.interview.infrastructure.ai.dto;

import java.util.List;

public class ResumeAnalysis {
    private String summary;
    private List<String> skills;
    private List<String> technologies;
    private List<String> strengths;
    private List<String> weaknesses;
    private String experience;
    private String projects;
    private Integer yearsOfExperience;
    private String currentRole;
    private String educationLevel;
    private String fullAnalysis;

    public ResumeAnalysis() {}

    public String getSummary() { return summary; }
    public void setSummary(String v) { this.summary = v; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> v) { this.skills = v; }
    public List<String> getTechnologies() { return technologies; }
    public void setTechnologies(List<String> v) { this.technologies = v; }
    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> v) { this.strengths = v; }
    public List<String> getWeaknesses() { return weaknesses; }
    public void setWeaknesses(List<String> v) { this.weaknesses = v; }
    public String getExperience() { return experience; }
    public void setExperience(String v) { this.experience = v; }
    public String getProjects() { return projects; }
    public void setProjects(String v) { this.projects = v; }
    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer v) { this.yearsOfExperience = v; }
    public String getCurrentRole() { return currentRole; }
    public void setCurrentRole(String v) { this.currentRole = v; }
    public String getEducationLevel() { return educationLevel; }
    public void setEducationLevel(String v) { this.educationLevel = v; }
    public String getFullAnalysis() { return fullAnalysis; }
    public void setFullAnalysis(String v) { this.fullAnalysis = v; }
}
