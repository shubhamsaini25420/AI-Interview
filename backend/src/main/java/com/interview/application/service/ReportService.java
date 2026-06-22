package com.interview.application.service;

import com.interview.application.dto.response.ReportResponse;
import com.interview.domain.entity.*;
import com.interview.domain.repository.InterviewQuestionRepository;
import com.interview.domain.repository.InterviewReportRepository;
import com.interview.domain.repository.InterviewRepository;
import com.interview.domain.repository.UserRepository;
import com.interview.infrastructure.ai.AiService;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final InterviewRepository interviewRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewReportRepository reportRepository;
    private final UserRepository userRepository;
    private final AiService aiService;

    @Value("${storage.upload-dir:uploads}")
    private String uploadDir;

    @Transactional
    public ReportResponse generateReport(UUID interviewId, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);

        if (interview.getStatus() != Interview.InterviewStatus.COMPLETED) {
            throw new IllegalArgumentException("Report can only be generated for completed interviews");
        }

        if (reportRepository.existsByInterviewId(interviewId)) {
            reportRepository.findByInterviewId(interviewId).ifPresent(reportRepository::delete);
        }

        List<InterviewQuestion> questions = questionRepository.findByInterviewId(interviewId);
        int answeredCount = (int) questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsAnswered()))
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .count();
        int skippedCount = (int) questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsSkipped()))
            .count();
        int totalQuestions = questions.size();

        StringBuilder transcript = new StringBuilder();
        questions.forEach(q -> {
            transcript.append("Q: ").append(q.getQuestionText()).append("\n");
            if (Boolean.TRUE.equals(q.getIsSkipped())) {
                transcript.append("A: [SKIPPED BY CANDIDATE]\n");
            } else if (q.getCandidateAnswer() != null) {
                transcript.append("A: ").append(q.getCandidateAnswer()).append("\n");
                if (q.getScore() != null) {
                    transcript.append("Score: ").append(q.getScore()).append("/10\n");
                }
            } else {
                transcript.append("A: [NO ANSWER]\n");
            }
            transcript.append("\n");
        });

        String summary;
        String recommendation;
        String reportStrengths;
        String areasForImprovement;
        InterviewReport.RecommendationType recType;

        Resume resume = interview.getResume();
        double overallScore = interview.getOverallScore() != null ? interview.getOverallScore() : 0;

        if (answeredCount == 0) {
            summary = "The candidate did not provide any answers during this interview. "
                + skippedCount + " question(s) were skipped. "
                + "No performance score was awarded. Please retake the interview and answer the questions "
                + "to receive a meaningful AI evaluation.";
            recommendation = "Not recommended — interview incomplete. All questions were skipped or left unanswered.";
            reportStrengths = "N/A — no answers to evaluate";
            areasForImprovement = "Complete the interview by answering questions instead of skipping them.";
            recType = InterviewReport.RecommendationType.STRONGLY_NOT_RECOMMEND;
        } else {
            summary = sanitizeSummaryText(aiService.generateInterviewSummary(
                transcript.toString(), interview.getCandidate().getFullName()));

            reportStrengths = buildAnsweredStrengths(questions, resume);
            areasForImprovement = buildImprovementAreas(questions, resume, skippedCount);

            recommendation = sanitizeSummaryText(aiService.generateFinalRecommendation(
                overallScore, reportStrengths, areasForImprovement));
            recType = determineRecommendationType(overallScore);
        }

        InterviewReport report = InterviewReport.builder()
            .interview(interview)
            .candidateSummary(interview.getCandidate().getFullName() + " - "
                + (resume != null && resume.getCurrentRole() != null ? resume.getCurrentRole() : "Candidate"))
            .resumeAnalysisSummary(resume != null && resume.getSummary() != null
                ? resume.getSummary() : "No resume summary available")
            .interviewSummary(summary)
            .strengths(reportStrengths)
            .areasForImprovement(areasForImprovement)
            .recommendation(recommendation)
            .technicalScore(interview.getTechnicalScore() != null ? interview.getTechnicalScore() : 0)
            .communicationScore(interview.getCommunicationScore() != null ? interview.getCommunicationScore() : 0)
            .confidenceScore(interview.getConfidenceScore() != null ? interview.getConfidenceScore() : 0)
            .problemSolvingScore(interview.getProblemSolvingScore() != null ? interview.getProblemSolvingScore() : 0)
            .overallScore(overallScore)
            .recommendationType(recType)
            .build();

        report = reportRepository.save(report);

        // Generate PDF
        try {
            String pdfPath = generatePdfReport(interview, questions, report);
            report.setPdfReportPath(pdfPath);
            report = reportRepository.save(report);
        } catch (Exception e) {
            log.error("PDF generation failed: {}", e.getMessage());
        }

        return mapToResponse(report, interviewId, totalQuestions, answeredCount, skippedCount);
    }

    @Transactional(readOnly = true)
    public ReportResponse getReport(UUID interviewId, String userEmail) {
        getInterviewForUser(interviewId, userEmail);
        InterviewReport report = reportRepository.findByInterviewId(interviewId)
            .orElseThrow(() -> new IllegalArgumentException("Report not found"));
        List<InterviewQuestion> questions = questionRepository.findByInterviewId(interviewId);
        int answeredCount = (int) questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsAnswered()))
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .count();
        int skippedCount = (int) questions.stream()
            .filter(q -> Boolean.TRUE.equals(q.getIsSkipped()))
            .count();
        return mapToResponse(report, interviewId, questions.size(), answeredCount, skippedCount);
    }

    private ReportResponse mapToResponse(InterviewReport report, UUID interviewId,
                                         int totalQuestions, int answeredCount, int skippedCount) {
        String completionStatus;
        if (answeredCount == 0) {
            completionStatus = "INCOMPLETE";
        } else if (skippedCount > 0) {
            completionStatus = "PARTIAL";
        } else {
            completionStatus = "COMPLETE";
        }

        return ReportResponse.builder()
            .id(report.getId())
            .interviewId(interviewId)
            .candidateSummary(report.getCandidateSummary())
            .resumeAnalysisSummary(report.getResumeAnalysisSummary())
            .interviewSummary(sanitizeSummaryText(report.getInterviewSummary()))
            .strengths(report.getStrengths())
            .areasForImprovement(report.getAreasForImprovement())
            .recommendation(sanitizeSummaryText(report.getRecommendation()))
            .technicalScore(report.getTechnicalScore())
            .communicationScore(report.getCommunicationScore())
            .confidenceScore(report.getConfidenceScore())
            .problemSolvingScore(report.getProblemSolvingScore())
            .overallScore(report.getOverallScore())
            .recommendationType(report.getRecommendationType())
            .generatedAt(report.getGeneratedAt())
            .pdfAvailable(report.getPdfReportPath() != null && !report.getPdfReportPath().isBlank())
            .totalQuestions(totalQuestions)
            .answeredQuestions(answeredCount)
            .skippedQuestions(skippedCount)
            .completionStatus(completionStatus)
            .build();
    }

    private String buildAnsweredStrengths(List<InterviewQuestion> questions, Resume resume) {
        List<String> strengths = questions.stream()
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .filter(q -> q.getScore() != null && q.getScore() >= 6)
            .map(q -> q.getTopic() != null ? "Strong in " + q.getTopic() : null)
            .filter(s -> s != null && !s.isBlank())
            .distinct()
            .limit(5)
            .toList();
        if (!strengths.isEmpty()) {
            return String.join(", ", strengths);
        }
        if (resume != null && resume.getStrengths() != null && !resume.getStrengths().isEmpty()) {
            return String.join(", ", resume.getStrengths());
        }
        return "Limited data — few or low-scoring answers provided";
    }

    private String buildImprovementAreas(List<InterviewQuestion> questions, Resume resume, int skippedCount) {
        StringBuilder areas = new StringBuilder();
        if (skippedCount > 0) {
            areas.append("Skipped ").append(skippedCount).append(" question(s). ");
        }
        long weakAnswers = questions.stream()
            .filter(q -> !Boolean.TRUE.equals(q.getIsSkipped()))
            .filter(q -> q.getScore() != null && q.getScore() < 5)
            .count();
        if (weakAnswers > 0) {
            areas.append("Improve performance on ").append(weakAnswers).append(" weak answer(s). ");
        }
        if (resume != null && resume.getWeaknesses() != null && !resume.getWeaknesses().isEmpty()) {
            areas.append(String.join(", ", resume.getWeaknesses()));
        }
        return areas.length() > 0 ? areas.toString().trim() : "Provide complete answers to all questions";
    }

    private String sanitizeSummaryText(String text) {
        if (text == null || text.isBlank()) {
            return "No summary available.";
        }
        String trimmed = text.trim();
        if (trimmed.startsWith("{") && trimmed.contains("\"summary\"")) {
            try {
                int start = trimmed.indexOf("\"summary\":\"");
                if (start >= 0) {
                    start += 11;
                    int end = trimmed.indexOf('"', start);
                    if (end > start) {
                        return trimmed.substring(start, end);
                    }
                }
            } catch (Exception ignored) {
                // fall through
            }
            return "Interview summary is being processed. Please regenerate the report if this persists.";
        }
        return trimmed;
    }

    @Transactional(readOnly = true)
    public byte[] getPdfReport(UUID interviewId, String userEmail) {
        getInterviewForUser(interviewId, userEmail);
        InterviewReport report = reportRepository.findByInterviewId(interviewId)
            .orElseThrow(() -> new IllegalArgumentException("Report not found"));

        try {
            if (report.getPdfReportPath() != null) {
                return Files.readAllBytes(Paths.get(report.getPdfReportPath()));
            }
            return generatePdfBytes(
                interviewRepository.findById(interviewId).orElseThrow(),
                questionRepository.findByInterviewId(interviewId),
                report
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to read PDF report: " + e.getMessage());
        }
    }

    private String generatePdfReport(Interview interview, List<InterviewQuestion> questions,
                                      InterviewReport report) throws Exception {
        Path reportsDir = Paths.get(uploadDir).toAbsolutePath().normalize().resolve("reports");
        if (!Files.exists(reportsDir)) Files.createDirectories(reportsDir);

        String fileName = "report_" + interview.getId() + ".pdf";
        String filePath = reportsDir.resolve(fileName).toAbsolutePath().toString();

        byte[] pdfBytes = generatePdfBytes(interview, questions, report);
        try (FileOutputStream fos = new FileOutputStream(filePath)) {
            fos.write(pdfBytes);
        }
        return filePath;
    }

    private byte[] generatePdfBytes(Interview interview, List<InterviewQuestion> questions,
                                     InterviewReport report) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 50, 50, 50, 50);
        PdfWriter.getInstance(document, baos);
        document.open();

        // Title
        Font titleFont = new Font(Font.FontFamily.HELVETICA, 24, Font.BOLD, new BaseColor(30, 60, 114));
        Font headerFont = new Font(Font.FontFamily.HELVETICA, 14, Font.BOLD, new BaseColor(30, 60, 114));
        Font normalFont = new Font(Font.FontFamily.HELVETICA, 11, Font.NORMAL);
        Font boldFont = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD);

        // Header
        Paragraph title = new Paragraph("Interview Assessment Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(Chunk.NEWLINE);

        // Candidate Info
        document.add(new Paragraph("Candidate Information", headerFont));
        addLine(document, "Name:", interview.getCandidate().getFullName(), boldFont, normalFont);
        addLine(document, "Email:", interview.getCandidate().getEmail(), boldFont, normalFont);
        addLine(document, "Interview Type:", interview.getType().name(), boldFont, normalFont);
        if (interview.getJobRole() != null)
            addLine(document, "Job Role:", interview.getJobRole(), boldFont, normalFont);
        if (interview.getCompletedAt() != null)
            addLine(document, "Date:", interview.getCompletedAt().format(
                DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")), boldFont, normalFont);
        document.add(Chunk.NEWLINE);

        // Scores
        document.add(new Paragraph("Evaluation Scores", headerFont));
        PdfPTable scoreTable = new PdfPTable(2);
        scoreTable.setWidthPercentage(60);
        addScoreRow(scoreTable, "Technical Score", report.getTechnicalScore(), boldFont, normalFont);
        addScoreRow(scoreTable, "Communication Score", report.getCommunicationScore(), boldFont, normalFont);
        addScoreRow(scoreTable, "Confidence Score", report.getConfidenceScore(), boldFont, normalFont);
        addScoreRow(scoreTable, "Problem Solving Score", report.getProblemSolvingScore(), boldFont, normalFont);

        Font overallFont = new Font(Font.FontFamily.HELVETICA, 13, Font.BOLD,
            new BaseColor(0, 128, 0));
        addScoreRow(scoreTable, "OVERALL SCORE", report.getOverallScore(), overallFont, overallFont);
        document.add(scoreTable);
        document.add(Chunk.NEWLINE);

        // Summary
        if (report.getInterviewSummary() != null) {
            document.add(new Paragraph("Interview Summary", headerFont));
            document.add(new Paragraph(report.getInterviewSummary(), normalFont));
            document.add(Chunk.NEWLINE);
        }

        // Recommendation
        document.add(new Paragraph("Recommendation", headerFont));
        Font recFont = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD,
            report.getRecommendationType() != null &&
            report.getRecommendationType().name().contains("NOT") ?
                new BaseColor(220, 0, 0) : new BaseColor(0, 150, 0));
        document.add(new Paragraph(
            report.getRecommendationType() != null ?
                report.getRecommendationType().name().replace("_", " ") : "PENDING",
            recFont));
        if (report.getRecommendation() != null) {
            document.add(new Paragraph(report.getRecommendation(), normalFont));
        }
        document.add(Chunk.NEWLINE);

        // Q&A
        document.add(new Paragraph("Interview Q&A", headerFont));
        int qNum = 1;
        for (InterviewQuestion q : questions) {
            if (q.getCandidateAnswer() == null) continue;
            Paragraph qPara = new Paragraph("Q" + qNum + ": " + q.getQuestionText(), boldFont);
            document.add(qPara);
            document.add(new Paragraph("Answer: " + q.getCandidateAnswer(), normalFont));
            if (q.getScore() != null) {
                document.add(new Paragraph("Score: " + q.getScore() + "/10", boldFont));
            }
            if (q.getAiEvaluation() != null) {
                document.add(new Paragraph("Evaluation: " + q.getAiEvaluation(), normalFont));
            }
            document.add(Chunk.NEWLINE);
            qNum++;
        }

        document.close();
        return baos.toByteArray();
    }

    private void addLine(Document doc, String label, String value,
                          Font labelFont, Font valueFont) throws DocumentException {
        Paragraph p = new Paragraph();
        p.add(new Chunk(label + " ", labelFont));
        p.add(new Chunk(value, valueFont));
        doc.add(p);
    }

    private void addScoreRow(PdfPTable table, String label, Double score,
                              Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(Rectangle.BOX);
        labelCell.setPadding(5);
        table.addCell(labelCell);

        String scoreText = score != null ? String.format("%.1f / 10", score) : "N/A";
        PdfPCell valueCell = new PdfPCell(new Phrase(scoreText, valueFont));
        valueCell.setBorder(Rectangle.BOX);
        valueCell.setPadding(5);
        table.addCell(valueCell);
    }

    private InterviewReport.RecommendationType determineRecommendationType(Double score) {
        if (score == null || score <= 0) return InterviewReport.RecommendationType.STRONGLY_NOT_RECOMMEND;
        if (score >= 8.5) return InterviewReport.RecommendationType.STRONGLY_RECOMMEND;
        if (score >= 7.0) return InterviewReport.RecommendationType.RECOMMEND;
        if (score >= 5.0) return InterviewReport.RecommendationType.NEUTRAL;
        if (score >= 3.0) return InterviewReport.RecommendationType.NOT_RECOMMEND;
        return InterviewReport.RecommendationType.STRONGLY_NOT_RECOMMEND;
    }

    private Interview getInterviewForUser(UUID interviewId, String userEmail) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new IllegalArgumentException("Interview not found"));

        User user = userRepository.findByEmailIgnoreCase(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getRole() != User.UserRole.ADMIN &&
            !interview.getCandidate().getEmail().equalsIgnoreCase(userEmail)) {
            throw new SecurityException("Access denied");
        }
        return interview;
    }
}
