package com.interview.infrastructure.ai;

import com.interview.domain.entity.Resume;
import com.interview.infrastructure.ai.dto.QuestionGenerationContext;
import org.springframework.stereotype.Component;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ResumeContextBuilder {

    public String buildProfile(QuestionGenerationContext ctx) {
        StringBuilder profile = new StringBuilder();

        if (ctx.getJobRole() != null && !ctx.getJobRole().isBlank()) {
            profile.append("Target role: ").append(ctx.getJobRole()).append("\n");
        }
        if (ctx.getJobDescription() != null && !ctx.getJobDescription().isBlank()) {
            profile.append("Job description: ")
                .append(truncate(ctx.getJobDescription(), 1200))
                .append("\n");
        }

        Resume resume = ctx.getResume();
        if (resume == null) {
            profile.append("Candidate profile: General software professional.\n");
            return profile.toString();
        }

        if (resume.getCurrentRole() != null && !resume.getCurrentRole().isBlank()) {
            profile.append("Current role: ").append(resume.getCurrentRole()).append("\n");
        }
        if (resume.getYearsOfExperience() != null) {
            profile.append("Experience: ").append(resume.getYearsOfExperience()).append(" years\n");
        }
        if (resume.getSummary() != null && !resume.getSummary().isBlank()) {
            profile.append("Summary: ").append(truncate(resume.getSummary(), 600)).append("\n");
        }
        if (resume.getSkills() != null && !resume.getSkills().isEmpty()) {
            profile.append("Skills: ").append(String.join(", ", resume.getSkills())).append("\n");
        }
        if (resume.getTechnologies() != null && !resume.getTechnologies().isEmpty()) {
            profile.append("Technologies: ").append(String.join(", ", resume.getTechnologies())).append("\n");
        }
        if (resume.getProjects() != null && !resume.getProjects().isBlank()) {
            profile.append("Projects: ").append(truncate(resume.getProjects(), 800)).append("\n");
        }
        if (resume.getExperience() != null && !resume.getExperience().isBlank()) {
            profile.append("Work history: ").append(truncate(resume.getExperience(), 800)).append("\n");
        }
        if (resume.getRawText() != null && !resume.getRawText().isBlank()) {
            profile.append("Resume excerpt: ").append(truncate(resume.getRawText(), 1500)).append("\n");
        }
        if (resume.getAiAnalysis() != null && !resume.getAiAnalysis().isBlank()) {
            profile.append("AI resume analysis: ").append(truncate(resume.getAiAnalysis(), 800)).append("\n");
        }
        if (resume.getStrengths() != null && !resume.getStrengths().isEmpty()) {
            profile.append("Strengths: ").append(String.join(", ", resume.getStrengths())).append("\n");
        }

        return profile.toString();
    }

    public List<String> primarySkills(QuestionGenerationContext ctx) {
        Set<String> skills = new LinkedHashSet<>();
        Resume resume = ctx.getResume();
        if (resume != null) {
            if (resume.getSkills() != null) {
                skills.addAll(resume.getSkills().stream()
                    .filter(s -> s != null && !s.isBlank())
                    .map(String::trim)
                    .collect(Collectors.toList()));
            }
            if (resume.getTechnologies() != null) {
                skills.addAll(resume.getTechnologies().stream()
                    .filter(s -> s != null && !s.isBlank())
                    .map(String::trim)
                    .collect(Collectors.toList()));
            }
        }
        if (skills.isEmpty()) {
            skills.addAll(List.of("Java", "Spring Boot", "REST APIs", "SQL", "System Design"));
        }
        return List.copyOf(skills);
    }

    private String truncate(String value, int max) {
        if (value == null) {
            return "";
        }
        return value.length() <= max ? value : value.substring(0, max) + "...";
    }
}
