package com.interview.infrastructure.ai;

import com.interview.infrastructure.ai.dto.QuestionGenerationContext;
import com.interview.infrastructure.ai.dto.GeneratedQuestion;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ResumeQuestionTemplateBank {

    private static final String[] HR_ANGLES = {
        "walk me through your background for",
        "what motivated you to apply for",
        "how does your experience with %s align with",
        "describe your career progression and how it prepares you for",
        "what strengths from your resume make you suitable for",
        "how would you explain your value proposition for",
        "what are your expectations in",
        "tell me about a milestone in your resume relevant to"
    };

    private static final String[] TECHNICAL_ANGLES = {
        "Explain how you used %s in a real project listed on your resume.",
        "What trade-offs did you consider when implementing %s in your past work?",
        "Describe the architecture of a system where you applied %s.",
        "How would you troubleshoot a production issue related to %s based on your experience?",
        "Compare your practical experience with %s versus another technology from your resume.",
        "What performance or scalability challenges did you solve using %s?",
        "How did you ensure code quality while working with %s?",
        "Describe a design decision involving %s that you would make differently today.",
        "How do you stay current with %s given your resume background?",
        "Walk through debugging a complex issue you solved using %s.",
        "How did you integrate %s with other components in your project?",
        "What security considerations did you apply when using %s?"
    };

    private static final String[] BEHAVIORAL_ANGLES = {
        "Tell me about a conflict you resolved while working with %s.",
        "Describe a time %s helped you deliver under a tight deadline.",
        "Share a failure or setback involving %s and what you learned.",
        "How did you collaborate with your team while using %s on a project?",
        "Describe a situation where you had to learn %s quickly to deliver results.",
        "Tell me about feedback you received related to %s and how you improved.",
        "Describe a leadership moment from your resume involving %s.",
        "How did you prioritize tasks when %s was critical to delivery?"
    };

    private static final String[] CODING_ANGLES = {
        "Write a function using %s that solves a problem similar to one in your resume projects.",
        "Implement a small utility in %s that you likely built in one of your listed projects.",
        "Code a solution in %s to process data the way you handled it in your work experience.",
        "Solve a practical coding task in %s based on requirements from your resume projects.",
        "Implement error handling in %s for a scenario you faced in your professional work."
    };

    public GeneratedQuestion build(QuestionGenerationContext ctx, List<String> skills, int variationSeed) {
        int order = Math.max(1, ctx.getQuestionNumber());
        int skillIndex = Math.floorMod(order + variationSeed, skills.size());
        int angleIndex = Math.floorMod(order + variationSeed * 3, angleCount(ctx.getInterviewType()));
        String skill = skills.get(skillIndex);
        String role = ctx.getJobRole() != null && !ctx.getJobRole().isBlank()
            ? ctx.getJobRole()
            : "the target role";

        String type = ctx.getInterviewType() != null ? ctx.getInterviewType().toUpperCase() : "TECHNICAL";
        GeneratedQuestion question = new GeneratedQuestion();
        question.setType(type);
        question.setDifficulty(order <= 2 ? "EASY" : order <= 6 ? "MEDIUM" : "HARD");
        question.setTopic(skill);
        question.setCategory("Resume Personalized");

        question.setQuestionText(switch (type) {
            case "HR" -> String.format(
                HR_ANGLES[angleIndex] + " %s, referencing your experience with %s from your resume.",
                role, skill);
            case "BEHAVIORAL" -> String.format(BEHAVIORAL_ANGLES[angleIndex], skill);
            case "CODING" -> String.format(CODING_ANGLES[angleIndex], resolveLanguage(skill));
            default -> String.format(TECHNICAL_ANGLES[angleIndex], skill);
        });

        question.setExpectedAnswer("Answer should reference the candidate resume, especially " + skill + ".");
        if ("CODING".equals(type)) {
            question.setProgrammingLanguage(resolveLanguage(skill));
        }
        return question;
    }

    private int angleCount(String type) {
        if (type == null) {
            return TECHNICAL_ANGLES.length;
        }
        return switch (type.toUpperCase()) {
            case "HR" -> HR_ANGLES.length;
            case "BEHAVIORAL" -> BEHAVIORAL_ANGLES.length;
            case "CODING" -> CODING_ANGLES.length;
            default -> TECHNICAL_ANGLES.length;
        };
    }

    private String resolveLanguage(String skill) {
        String normalized = skill.toLowerCase();
        if (normalized.contains("python")) {
            return "python";
        }
        if (normalized.contains("javascript") || normalized.contains("node") || normalized.contains("react")
            || normalized.contains("typescript")) {
            return "javascript";
        }
        return "java";
    }
}
