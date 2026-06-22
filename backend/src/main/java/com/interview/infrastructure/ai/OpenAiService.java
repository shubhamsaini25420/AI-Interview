package com.interview.infrastructure.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interview.domain.entity.Resume;
import com.interview.infrastructure.ai.dto.GeneratedQuestion;
import com.interview.infrastructure.ai.dto.QuestionEvaluation;
import com.interview.infrastructure.ai.dto.QuestionGenerationContext;
import com.interview.infrastructure.ai.dto.ResumeAnalysis;
import okhttp3.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
@Primary
public class OpenAiService implements AiService {

    private static final Logger log = LoggerFactory.getLogger(OpenAiService.class);

    @Value("${ai.openai.api-key:demo-key}")
    private String apiKey;

    @Value("${ai.openai.model:gpt-4o}")
    private String model;

    @Value("${ai.openai.base-url:https://api.openai.com/v1}")
    private String baseUrl;

    @Value("${ai.openai.max-tokens:2000}")
    private int maxTokens;

    @Value("${ai.openai.temperature:0.7}")
    private double temperature;

    @Value("${ai.mock-enabled:false}")
    private boolean mockEnabled;

    private final ObjectMapper objectMapper;
    private final ResumeContextBuilder resumeContextBuilder;
    private final ResumeQuestionTemplateBank templateBank;

    public OpenAiService(ObjectMapper objectMapper,
                         ResumeContextBuilder resumeContextBuilder,
                         ResumeQuestionTemplateBank templateBank) {
        this.objectMapper = objectMapper;
        this.resumeContextBuilder = resumeContextBuilder;
        this.templateBank = templateBank;
    }

    private OkHttpClient getHttpClient() {
        return new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)
            .build();
    }

    private String callOpenAI(String systemPrompt, String userPrompt) {
        if (shouldUseMock()) {
            return getMockResponse(userPrompt);
        }
        try {
            OkHttpClient client = getHttpClient();
            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", userPrompt)
            ));
            body.put("max_tokens", maxTokens);
            body.put("temperature", temperature);

            Request request = new Request.Builder()
                .url(baseUrl + "/chat/completions")
                .addHeader("Authorization", "Bearer " + apiKey)
                .addHeader("Content-Type", "application/json")
                .post(RequestBody.create(objectMapper.writeValueAsString(body),
                    MediaType.parse("application/json")))
                .build();

            try (Response response = client.newCall(request).execute()) {
                ResponseBody responseBody = response.body();
                if (!response.isSuccessful()) {
                    String errBody = responseBody != null ? responseBody.string() : "No error body";
                    log.error("OpenAI API error: {} - {}", response.code(), errBody);
                    throw new IllegalStateException("AI service unavailable (HTTP " + response.code() + ")");
                }
                if (responseBody == null) {
                    throw new IllegalStateException("Empty response body from AI service");
                }
                JsonNode json = objectMapper.readTree(responseBody.string());
                return json.path("choices").get(0).path("message").path("content").asText();
            }
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            log.error("AI call failed: {}", e.getMessage(), e);
            throw new IllegalStateException("AI service unavailable");
        }
    }

    private boolean shouldUseMock() {
        return mockEnabled
            || apiKey == null
            || apiKey.isBlank()
            || apiKey.startsWith("demo")
            || apiKey.equals("your-openai-api-key");
    }

    private String getMockResponse(String prompt) {
        if (prompt.contains("INTERVIEW_SUMMARY")) {
            return buildMockInterviewSummary(prompt);
        }
        if (prompt.contains("FINAL_RECOMMENDATION")) {
            return buildMockFinalRecommendation(prompt);
        }
        if (prompt.contains("EVALUATE_ANSWER")) {
            return buildMockEvaluation(prompt);
        }
        if (prompt.contains("Analyze this resume")) {
            return """
                {"summary":"Experienced software engineer with strong technical background",
                 "skills":["Java","Spring Boot","Microservices","REST APIs","Git"],
                 "technologies":["Java","Spring","PostgreSQL","Docker","Kubernetes"],
                 "strengths":["Strong problem solving","Good communication","Team player"],
                 "weaknesses":["Could improve on public speaking","Learning cloud technologies"],
                 "experience":"5 years of software development experience",
                 "projects":"Built multiple enterprise applications",
                 "yearsOfExperience":5,
                 "currentRole":"Senior Software Engineer",
                 "educationLevel":"Bachelor's",
                 "fullAnalysis":"Strong candidate with solid Java and Spring Boot skills."}
                """;
        }
        if (prompt.contains("NEXT_QUESTION") || prompt.contains("next interview question")) {
            return buildMockNextQuestionJson(prompt);
        }
        if (prompt.startsWith("Generate ") && prompt.contains("interview questions")) {
            return buildMockQuestionsJson(prompt);
        }
        return "Analysis completed successfully.";
    }

    @Override
    public ResumeAnalysis analyzeResume(String resumeText) {
        if (shouldUseMock()) {
            return buildMockResumeAnalysis(resumeText);
        }
        String systemPrompt = "You are an expert HR analyst. Analyze the resume and return JSON only.";
        String response = callOpenAI(systemPrompt, "Analyze this resume:\n" + resumeText.substring(0, Math.min(resumeText.length(), 3000)));
        try {
            String json = extractJson(response);
            JsonNode node = objectMapper.readTree(json);
            ResumeAnalysis analysis = new ResumeAnalysis();
            analysis.setSummary(node.path("summary").asText());
            analysis.setSkills(parseStringList(node.path("skills")));
            analysis.setTechnologies(parseStringList(node.path("technologies")));
            analysis.setStrengths(parseStringList(node.path("strengths")));
            analysis.setWeaknesses(parseStringList(node.path("weaknesses")));
            analysis.setExperience(node.path("experience").asText());
            analysis.setProjects(node.path("projects").asText());
            analysis.setYearsOfExperience(node.path("yearsOfExperience").asInt(0));
            analysis.setCurrentRole(node.path("currentRole").asText());
            analysis.setEducationLevel(node.path("educationLevel").asText());
            analysis.setFullAnalysis(node.path("fullAnalysis").asText());
            return analysis;
        } catch (Exception e) {
            log.error("Resume parse failed: {}", e.getMessage());
            ResumeAnalysis a = new ResumeAnalysis();
            a.setSummary("Resume analyzed"); a.setFullAnalysis(response);
            a.setSkills(new ArrayList<>()); a.setTechnologies(new ArrayList<>());
            a.setStrengths(new ArrayList<>()); a.setWeaknesses(new ArrayList<>());
            return a;
        }
    }

    @Override
    public List<GeneratedQuestion> generateInterviewQuestions(QuestionGenerationContext context, int count) {
        String profile = resumeContextBuilder.buildProfile(context);
        String systemPrompt = """
            You are a senior technical interviewer. Generate personalized interview questions strictly from the candidate resume profile.
            Return ONLY a JSON array. Each item must include:
            questionText, expectedAnswer, type, difficulty, topic, category.
            For CODING questions also include programmingLanguage.
            Rules:
            - Every question must reference resume skills, projects, roles, or technologies.
            - Do NOT repeat questions listed in previousQuestions.
            - Match the requested interview type and difficulty progression.
            """;
        String userPrompt = """
            Generate %d %s interview questions.
            Question number starts at: %d
            Total planned questions: %d
            Candidate profile:
            %s
            Already asked (do not repeat):
            %s
            """.formatted(
            count,
            context.getInterviewType(),
            context.getQuestionNumber(),
            context.getTotalQuestions(),
            profile,
            formatPreviousQuestions(context.getPreviousQuestions())
        );
        return parseQuestionList(callOpenAI(systemPrompt, userPrompt));
    }

    @Override
    public GeneratedQuestion generateNextQuestion(QuestionGenerationContext context) {
        String profile = resumeContextBuilder.buildProfile(context);
        String systemPrompt = """
            You are a senior technical interviewer conducting a live interview.
            Generate ONE next question tailored to the candidate resume and their last answer.
            Return ONLY one JSON object with fields:
            questionText, expectedAnswer, type, difficulty, topic, category, programmingLanguage (for coding).
            Rules:
            - Must be unique and not repeat previousQuestions.
            - Must relate to resume skills/projects/role or logically follow the last answer.
            - Keep question concise and interview-ready.
            """;
        String userPrompt = """
            NEXT_QUESTION
            Interview type: %s
            Question number: %d of %d
            Candidate profile:
            %s
            Previous questions (never repeat):
            %s
            Last candidate answer:
            %s
            Generate the next best question now.
            """.formatted(
            context.getInterviewType(),
            context.getQuestionNumber(),
            context.getTotalQuestions(),
            profile,
            formatPreviousQuestions(context.getPreviousQuestions()),
            context.getLastAnswer() != null && !context.getLastAnswer().isBlank()
                ? truncate(context.getLastAnswer(), 1200)
                : "No previous answer yet."
        );

        String response = callOpenAI(systemPrompt, userPrompt);
        try {
            return mapToQuestion(objectMapper.readTree(extractJson(response)));
        } catch (Exception e) {
            log.warn("Failed to parse generated question, using resume-based fallback: {}", e.getMessage());
            return templateBank.build(context, resumeContextBuilder.primarySkills(context), 0);
        }
    }

    @Override
    public QuestionEvaluation evaluateAnswer(String question, String answer, String questionType) {
        if (answer == null || answer.isBlank() || answer.trim().equalsIgnoreCase("SKIPPED")) {
            QuestionEvaluation skipped = new QuestionEvaluation();
            skipped.setScore(0);
            skipped.setEvaluation("Question skipped by candidate. No score awarded.");
            skipped.setCorrect(false);
            return skipped;
        }

        String systemPrompt = "You are an expert interviewer. Return evaluation as JSON only.";
        String userPrompt = "EVALUATE_ANSWER\nType: " + questionType + "\nQ: " + question + "\nA: " + answer;
        String response = callOpenAI(systemPrompt, userPrompt);
        try {
            JsonNode node = objectMapper.readTree(extractJson(response));
            QuestionEvaluation eval = new QuestionEvaluation();
            eval.setScore(Math.min(10, Math.max(0, node.path("score").asInt(0))));
            eval.setEvaluation(node.path("evaluation").asText("Answer evaluated."));
            eval.setStrengths(node.path("strengths").asText(""));
            eval.setImprovements(node.path("improvements").asText(""));
            eval.setCorrect(node.path("isCorrect").asBoolean(false));
            return eval;
        } catch (Exception e) {
            QuestionEvaluation eval = new QuestionEvaluation();
            eval.setScore(0);
            eval.setEvaluation("Answer recorded. AI evaluation unavailable.");
            return eval;
        }
    }

    @Override
    public String generateInterviewSummary(String transcript, String candidateName) {
        return callOpenAI("You are an HR professional. Write a concise interview summary in plain English.",
            "INTERVIEW_SUMMARY\nWrite summary for " + candidateName + ":\n"
                + transcript.substring(0, Math.min(transcript.length(), 2000)));
    }

    @Override
    public String generateFinalRecommendation(double score, String strengths, String weaknesses) {
        return callOpenAI("You are an HR professional. Write a hiring recommendation in plain English.",
            "FINAL_RECOMMENDATION\nScore: " + score + "/10\nStrengths: " + strengths + "\nWeaknesses: " + weaknesses);
    }

    private String buildMockEvaluation(String prompt) {
        if (prompt.contains("A: SKIPPED") || prompt.contains("A: [SKIPPED")) {
            return """
                {"score":0,"evaluation":"Question skipped by candidate. No score awarded.",
                 "strengths":"","improvements":"Attempt to answer questions to receive a meaningful evaluation.",
                 "isCorrect":false}
                """;
        }
        return """
            {"score":7,"evaluation":"Good answer with clear structure. Shows understanding of the topic.",
             "strengths":"Clear explanation, good examples","improvements":"Could add more depth",
             "isCorrect":true}
            """;
    }

    private String buildMockInterviewSummary(String prompt) {
        long skipped = prompt.lines().filter(line -> line.contains("[SKIPPED BY CANDIDATE]")).count();
        long answered = prompt.lines().filter(line -> line.startsWith("A: ") && !line.contains("[SKIPPED")).count();

        if (answered == 0 && skipped > 0) {
            return "The candidate did not answer any interview questions — all questions were skipped. "
                + "No performance evaluation could be completed. We recommend retaking the interview and "
                + "providing answers to receive a meaningful AI assessment.";
        }
        if (skipped > 0) {
            return String.format(
                "The candidate answered %d question(s) and skipped %d. Based on the responses provided, "
                    + "the interview shows partial participation. Skipped questions were not scored.",
                answered, skipped);
        }
        return "The candidate completed the interview and provided answers across the session. "
            + "Responses demonstrated relevant knowledge aligned with the resume and role requirements.";
    }

    private String buildMockFinalRecommendation(String prompt) {
        try {
            String scorePart = prompt.substring(prompt.indexOf("Score: ") + 7);
            double score = Double.parseDouble(scorePart.split("/")[0].trim());
            if (score <= 0) {
                return "Not recommended for hiring at this stage. The candidate skipped all questions "
                    + "or did not provide evaluable answers. Please complete a full interview attempt.";
            }
            if (score >= 7) {
                return "Recommended based on interview performance. The candidate demonstrated solid "
                    + "technical understanding and communication skills.";
            }
            return "Further evaluation suggested. The candidate showed some relevant skills but may "
                + "benefit from additional assessment in key areas.";
        } catch (Exception e) {
            return "Complete the interview with substantive answers to receive a hiring recommendation.";
        }
    }

    private ResumeAnalysis buildMockResumeAnalysis(String resumeText) {
        String text = resumeText != null ? resumeText.toLowerCase() : "";
        List<String> knownSkills = List.of(
            "java", "spring boot", "spring", "microservices", "rest", "api", "postgresql", "mysql",
            "docker", "kubernetes", "aws", "azure", "react", "angular", "javascript", "typescript",
            "python", "node", "git", "kafka", "redis", "mongodb", "sql", "hibernate", "junit"
        );
        List<String> found = new ArrayList<>();
        for (String skill : knownSkills) {
            if (text.contains(skill)) {
                found.add(formatSkillName(skill));
            }
        }
        if (found.isEmpty()) {
            found.addAll(List.of("Java", "Spring Boot", "REST APIs", "SQL", "Git"));
        }

        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setSummary(extractFirstMeaningfulLine(resumeText, "Experienced professional with relevant technical background"));
        analysis.setSkills(new ArrayList<>(found));
        analysis.setTechnologies(new ArrayList<>(found));
        analysis.setStrengths(new ArrayList<>(List.of("Problem solving", "Technical depth", "Team collaboration")));
        analysis.setWeaknesses(new ArrayList<>(List.of("Continuous learning", "Public speaking")));
        analysis.setExperience(truncate(resumeText, 500));
        analysis.setProjects(extractSectionHint(resumeText, "project", "Multiple projects listed on resume"));
        analysis.setYearsOfExperience(estimateYears(text));
        analysis.setCurrentRole(extractSectionHint(resumeText, "engineer", "Software Engineer"));
        analysis.setEducationLevel("Bachelor's");
        analysis.setFullAnalysis("Resume analyzed locally for personalized interview questions based on listed skills and experience.");
        return analysis;
    }

    private String formatSkillName(String skill) {
        return switch (skill) {
            case "rest", "api" -> "REST APIs";
            case "node" -> "Node.js";
            case "spring boot" -> "Spring Boot";
            default -> skill.substring(0, 1).toUpperCase() + skill.substring(1);
        };
    }

    private int estimateYears(String text) {
        if (text.contains("10+") || text.contains("ten years")) {
            return 10;
        }
        if (text.contains("8 years") || text.contains("eight years")) {
            return 8;
        }
        if (text.contains("5 years") || text.contains("five years")) {
            return 5;
        }
        if (text.contains("3 years") || text.contains("three years")) {
            return 3;
        }
        return 4;
    }

    private String extractFirstMeaningfulLine(String text, String fallback) {
        if (text == null || text.isBlank()) {
            return fallback;
        }
        for (String line : text.split("\n")) {
            String trimmed = line.trim();
            if (trimmed.length() > 20 && !trimmed.matches("(?i).*@.*\\..*")) {
                return truncate(trimmed, 200);
            }
        }
        return truncate(text, 200);
    }

    private String extractSectionHint(String text, String keyword, String fallback) {
        if (text == null || text.isBlank()) {
            return fallback;
        }
        for (String line : text.split("\n")) {
            if (line.toLowerCase().contains(keyword) && line.trim().length() > 10) {
                return truncate(line.trim(), 300);
            }
        }
        return fallback;
    }

    private String buildCandidateProfile(Resume resume) {
        return resumeContextBuilder.buildProfile(QuestionGenerationContext.builder().resume(resume).build());
    }

    private String formatPreviousQuestions(List<String> previousQuestions) {
        if (previousQuestions == null || previousQuestions.isEmpty()) {
            return "None";
        }
        return String.join("\n- ", previousQuestions);
    }

    private String truncate(String value, int max) {
        if (value == null) {
            return "";
        }
        return value.length() <= max ? value : value.substring(0, max) + "...";
    }

    private String buildMockNextQuestionJson(String prompt) {
        QuestionGenerationContext ctx = parseMockContext(prompt);
        int seed = ctx.getQuestionNumber() + (ctx.getPreviousQuestions() != null ? ctx.getPreviousQuestions().size() : 0);
        GeneratedQuestion question = templateBank.build(ctx, resumeContextBuilder.primarySkills(ctx), seed);
        try {
            return objectMapper.writeValueAsString(question);
        } catch (Exception e) {
            return "{\"questionText\":\"Tell me about a project from your resume.\",\"type\":\"TECHNICAL\",\"difficulty\":\"MEDIUM\"}";
        }
    }

    private String buildMockQuestionsJson(String prompt) {
        QuestionGenerationContext ctx = parseMockContext(prompt);
        int count = extractMockCount(prompt, ctx.getTotalQuestions() > 0 ? ctx.getTotalQuestions() : 5);
        List<GeneratedQuestion> questions = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            QuestionGenerationContext iteration = QuestionGenerationContext.builder()
                .resume(ctx.getResume())
                .interviewType(ctx.getInterviewType())
                .jobRole(ctx.getJobRole())
                .jobDescription(ctx.getJobDescription())
                .previousQuestions(questions.stream().map(GeneratedQuestion::getQuestionText).toList())
                .questionNumber(ctx.getQuestionNumber() + i)
                .totalQuestions(Math.max(count, ctx.getTotalQuestions()))
                .build();
            questions.add(templateBank.build(iteration, resumeContextBuilder.primarySkills(iteration), i));
        }
        try {
            return objectMapper.writeValueAsString(questions);
        } catch (Exception e) {
            return "[]";
        }
    }

    private QuestionGenerationContext parseMockContext(String prompt) {
        QuestionGenerationContext.QuestionGenerationContextBuilder builder = QuestionGenerationContext.builder()
            .previousQuestions(parsePreviousQuestions(prompt));

        if (prompt.contains("Target role:")) {
            builder.jobRole(extractLineValue(prompt, "Target role:"));
        }
        if (prompt.contains("Job description:")) {
            builder.jobDescription(extractLineValue(prompt, "Job description:"));
        }
        if (prompt.contains("Interview type:")) {
            builder.interviewType(extractLineValue(prompt, "Interview type:"));
        } else if (prompt.contains("Generate")) {
            builder.interviewType(extractMockType(prompt, "TECHNICAL"));
        } else {
            builder.interviewType("TECHNICAL");
        }

        Resume resume = parseResumeFromProfile(prompt);
        builder.resume(resume);

        int questionNumber = extractMockInt(prompt, "Question number:", 1);
        int totalQuestions = extractMockInt(prompt, "Total planned questions:", 5);
        if (prompt.contains("Question number:") && prompt.contains(" of ")) {
            try {
                String part = prompt.substring(prompt.indexOf("Question number:"));
                totalQuestions = Integer.parseInt(part.split(" of ")[1].trim().split("\\s")[0]);
            } catch (Exception ignored) {
                // keep default
            }
        }

        builder.questionNumber(questionNumber);
        builder.totalQuestions(totalQuestions);
        return builder.build();
    }

    private Resume parseResumeFromProfile(String prompt) {
        Resume resume = new Resume();
        if (prompt.contains("Current role:")) {
            resume.setCurrentRole(extractLineValue(prompt, "Current role:"));
        }
        if (prompt.contains("Experience:")) {
            try {
                String years = extractLineValue(prompt, "Experience:").replace(" years", "").trim();
                resume.setYearsOfExperience(Integer.parseInt(years.split("\\s")[0]));
            } catch (Exception ignored) {
                // optional field
            }
        }
        if (prompt.contains("Summary:")) {
            resume.setSummary(extractLineValue(prompt, "Summary:"));
        }
        if (prompt.contains("Skills:")) {
            resume.setSkills(parseCommaList(extractLineValue(prompt, "Skills:")));
        }
        if (prompt.contains("Technologies:")) {
            resume.setTechnologies(parseCommaList(extractLineValue(prompt, "Technologies:")));
        }
        if (prompt.contains("Projects:")) {
            resume.setProjects(extractLineValue(prompt, "Projects:"));
        }
        if (prompt.contains("Work history:")) {
            resume.setExperience(extractLineValue(prompt, "Work history:"));
        }
        if (prompt.contains("AI resume analysis:")) {
            resume.setAiAnalysis(extractLineValue(prompt, "AI resume analysis:"));
        }
        if (prompt.contains("Strengths:")) {
            resume.setStrengths(parseCommaList(extractLineValue(prompt, "Strengths:")));
        }
        if (resume.getSkills() == null || resume.getSkills().isEmpty()) {
            resume.setSkills(new ArrayList<>(List.of("Java", "Spring Boot", "REST APIs", "SQL")));
            resume.setTechnologies(new ArrayList<>(resume.getSkills()));
        }
        return resume;
    }

    private List<String> parseCommaList(String value) {
        if (value == null || value.isBlank()) {
            return new ArrayList<>();
        }
        return new ArrayList<>(List.of(value.split(",")).stream()
            .map(String::trim)
            .filter(s -> !s.isBlank())
            .toList());
    }

    private List<String> parsePreviousQuestions(String prompt) {
        List<String> previous = new ArrayList<>();
        if (!prompt.contains("Previous questions") && !prompt.contains("Already asked")) {
            return previous;
        }
        int start = prompt.contains("Previous questions")
            ? prompt.indexOf("Previous questions")
            : prompt.indexOf("Already asked");
        String block = prompt.substring(start);
        int end = block.indexOf("\n\n");
        if (end > 0) {
            block = block.substring(0, end);
        }
        for (String line : block.split("\n")) {
            String trimmed = line.trim();
            if (trimmed.startsWith("- ")) {
                previous.add(trimmed.substring(2).trim());
            } else if (!trimmed.contains("questions") && !trimmed.equals("None")
                && trimmed.length() > 10 && !trimmed.startsWith("Last candidate")) {
                previous.add(trimmed);
            }
        }
        return previous;
    }

    private int extractMockCount(String prompt, int defaultValue) {
        try {
            if (prompt.startsWith("Generate ")) {
                return Integer.parseInt(prompt.substring(9, prompt.indexOf(' ', 9)).trim());
            }
        } catch (Exception ignored) {
            // use default
        }
        return defaultValue;
    }

    private String extractMockType(String prompt, String defaultValue) {
        try {
            if (prompt.startsWith("Generate ")) {
                String rest = prompt.substring(prompt.indexOf(' ', prompt.indexOf(' ') + 1) + 1);
                return rest.split(" interview questions")[0].trim().toUpperCase();
            }
        } catch (Exception ignored) {
            // use default
        }
        return defaultValue;
    }

    private int extractMockInt(String prompt, String key, int defaultValue) {
        try {
            if (!prompt.contains(key)) {
                return defaultValue;
            }
            String value = prompt.substring(prompt.indexOf(key) + key.length()).trim();
            return Integer.parseInt(value.split("\\s")[0].replace(":", ""));
        } catch (Exception ignored) {
            return defaultValue;
        }
    }

    private String extractLineValue(String prompt, String key) {
        try {
            String value = prompt.substring(prompt.indexOf(key) + key.length());
            return value.split("\n")[0].trim();
        } catch (Exception e) {
            return "";
        }
    }

    private String extractJson(String text) {
        int arrStart = text.indexOf('[');
        int objStart = text.indexOf('{');
        if (arrStart != -1 && (objStart == -1 || arrStart < objStart)) {
            int end = text.lastIndexOf(']') + 1;
            return end > arrStart ? text.substring(arrStart, end) : text;
        }
        if (objStart != -1) {
            int end = text.lastIndexOf('}') + 1;
            return end > objStart ? text.substring(objStart, end) : text;
        }
        return text;
    }

    private List<String> parseStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) node.forEach(n -> list.add(n.asText()));
        return list;
    }

    private List<GeneratedQuestion> parseQuestionList(String response) {
        try {
            JsonNode array = objectMapper.readTree(extractJson(response));
            List<GeneratedQuestion> questions = new ArrayList<>();
            if (array.isArray()) array.forEach(n -> questions.add(mapToQuestion(n)));
            return questions;
        } catch (Exception e) {
            log.error("Parse questions failed: {}", e.getMessage());
            return getDefaultQuestions();
        }
    }

    private GeneratedQuestion mapToQuestion(JsonNode node) {
        GeneratedQuestion q = new GeneratedQuestion();
        q.setQuestionText(node.path("questionText").asText("What is your experience with Java?"));
        q.setExpectedAnswer(node.path("expectedAnswer").asText(""));
        q.setType(node.path("type").asText("TECHNICAL"));
        q.setDifficulty(node.path("difficulty").asText("MEDIUM"));
        q.setTopic(node.path("topic").asText(""));
        q.setCategory(node.path("category").asText(""));
        q.setProgrammingLanguage(node.path("programmingLanguage").asText(""));
        q.setStarterCode(node.path("starterCode").asText(""));
        q.setTestCases(node.path("testCases").asText(""));
        return q;
    }

    private List<GeneratedQuestion> getDefaultQuestions() {
        List<GeneratedQuestion> list = new ArrayList<>();
        String[][] defaults = {
            {"Tell me about yourself.", "HR", "EASY"},
            {"What are your greatest technical strengths?", "TECHNICAL", "EASY"},
            {"Describe a challenging project you worked on.", "BEHAVIORAL", "MEDIUM"},
            {"How do you handle tight deadlines?", "HR", "MEDIUM"},
            {"What technologies are you most proficient in?", "TECHNICAL", "EASY"}
        };
        for (String[] d : defaults) {
            GeneratedQuestion q = new GeneratedQuestion();
            q.setQuestionText(d[0]); q.setType(d[1]); q.setDifficulty(d[2]);
            list.add(q);
        }
        return list;
    }
}
