package com.interview.application.service;

import com.interview.application.dto.response.ResumeResponse;
import com.interview.domain.entity.Resume;
import com.interview.domain.entity.User;
import com.interview.domain.repository.ResumeRepository;
import com.interview.domain.repository.UserRepository;
import com.interview.infrastructure.ai.AiService;
import com.interview.infrastructure.ai.dto.ResumeAnalysis;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final AuditLogService auditLogService;

    @Value("${storage.upload-dir:uploads}")
    private String uploadDir;

    @Transactional
    public ResumeResponse uploadResume(MultipartFile file, String userEmail) {
        User candidate = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        validateFile(file);

        String safeFileName = sanitizeFileName(file.getOriginalFilename());
        String storedFileName = UUID.randomUUID() + "_" + safeFileName;
        String filePath = saveFile(file, storedFileName);
        String fileType = getFileExtension(safeFileName);

        Resume resume = Resume.builder()
            .candidate(candidate)
            .originalFileName(file.getOriginalFilename())
            .storedFileName(storedFileName)
            .filePath(filePath)
            .fileType(fileType)
            .fileSize(file.getSize())
            .status(Resume.ResumeStatus.PENDING)
            .build();

        resume = resumeRepository.save(resume);
        log.info("Resume uploaded for user {}: {}", userEmail, resume.getId());

        // Trigger async analysis
        analyzeResumeAsync(resume.getId());

        auditLogService.log(candidate.getId(), userEmail, "RESUME_UPLOADED", "Resume",
            resume.getId().toString(), "File: " + file.getOriginalFilename());

        return mapToResponse(resume);
    }

    @Async
    @Transactional
    public void analyzeResumeAsync(UUID resumeId) {
        try {
            Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found"));

            resume.setStatus(Resume.ResumeStatus.ANALYZING);
            resumeRepository.save(resume);

            String rawText = extractText(resume.getFilePath(), resume.getFileType());
            resume.setRawText(rawText);

            ResumeAnalysis analysis = aiService.analyzeResume(rawText);
            applyAnalysis(resume, analysis);

            resume.setStatus(Resume.ResumeStatus.ANALYZED);
            resume.setAnalyzedAt(LocalDateTime.now());
            resumeRepository.save(resume);
            log.info("Resume analyzed successfully: {}", resumeId);

        } catch (Exception e) {
            log.error("Resume analysis failed for {}: {}", resumeId, e.getMessage(), e);
            resumeRepository.findById(resumeId).ifPresent(r -> {
                r.setStatus(Resume.ResumeStatus.FAILED);
                resumeRepository.save(r);
            });
        }
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResume(UUID resumeId, String userEmail) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new IllegalArgumentException("Resume not found"));
        validateOwnership(resume, userEmail);
        return mapToResponse(resume);
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getCandidateResumes(String userEmail) {
        User candidate = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return resumeRepository.findByCandidateOrderByUploadedAtDesc(candidate)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public ResumeResponse reanalyzeResume(UUID resumeId, String userEmail) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new IllegalArgumentException("Resume not found"));
        validateOwnership(resume, userEmail);
        resume.setStatus(Resume.ResumeStatus.PENDING);
        resumeRepository.save(resume);
        analyzeResumeAsync(resumeId);
        return mapToResponse(resume);
    }

    @Transactional
    public Resume ensureAnalyzedForInterview(UUID resumeId, User candidate) {
        Resume resume;
        if (resumeId != null) {
            resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found"));
            if (!resume.getCandidate().getId().equals(candidate.getId())) {
                throw new SecurityException("Access denied");
            }
        } else {
            resume = resumeRepository.findTopByCandidateOrderByUploadedAtDesc(candidate)
                .orElseThrow(() -> new IllegalArgumentException(
                    "Please upload a resume before starting an interview. Questions are personalized from your resume."));
        }

        if (resume.getStatus() == Resume.ResumeStatus.ANALYZED && hasProfileData(resume)) {
            return resume;
        }

        try {
            resume.setStatus(Resume.ResumeStatus.ANALYZING);
            resumeRepository.save(resume);

            String rawText = extractText(resume.getFilePath(), resume.getFileType());
            resume.setRawText(rawText);

            ResumeAnalysis analysis = aiService.analyzeResume(rawText);
            applyAnalysis(resume, analysis);

            resume.setStatus(Resume.ResumeStatus.ANALYZED);
            resume.setAnalyzedAt(LocalDateTime.now());
            return resumeRepository.save(resume);
        } catch (Exception e) {
            log.error("Synchronous resume analysis failed for {}: {}", resume.getId(), e.getMessage(), e);
            resume.setStatus(Resume.ResumeStatus.FAILED);
            resumeRepository.save(resume);
            throw new IllegalStateException(
                "Could not analyze your resume. Please re-upload it and try again.", e);
        }
    }

    private boolean hasProfileData(Resume resume) {
        boolean hasSkills = resume.getSkills() != null && !resume.getSkills().isEmpty();
        boolean hasTechnologies = resume.getTechnologies() != null && !resume.getTechnologies().isEmpty();
        boolean hasRawText = resume.getRawText() != null && !resume.getRawText().isBlank();
        boolean hasSummary = resume.getSummary() != null && !resume.getSummary().isBlank();
        return hasSkills || hasTechnologies || hasRawText || hasSummary;
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String ext = getFileExtension(file.getOriginalFilename()).toLowerCase();
        if (!List.of("pdf", "docx", "doc").contains(ext)) {
            throw new IllegalArgumentException("Unsupported file type. Use PDF or DOCX.");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size exceeds 10MB limit");
        }
    }

    private String saveFile(MultipartFile file, String fileName) {
        try {
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);
            Path filePath = uploadPath.resolve(fileName).normalize();
            if (!filePath.startsWith(uploadPath)) {
                throw new SecurityException("Invalid file path");
            }
            file.transferTo(filePath.toFile());
            return filePath.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file: " + e.getMessage());
        }
    }

    private String sanitizeFileName(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return "upload.bin";
        }
        String baseName = Paths.get(originalFilename).getFileName().toString();
        baseName = baseName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (baseName.contains("..") || baseName.isBlank()) {
            return "upload.bin";
        }
        return baseName.length() > 200 ? baseName.substring(0, 200) : baseName;
    }

    private String extractText(String filePath, String fileType) throws IOException {
        File file = new File(filePath);
        return switch (fileType.toLowerCase()) {
            case "pdf" -> extractFromPdf(file);
            case "docx", "doc" -> extractFromDocx(file);
            default -> throw new IllegalArgumentException("Unsupported file type: " + fileType);
        };
    }

    private String extractFromPdf(File file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractFromDocx(File file) throws IOException {
        try (InputStream is = Files.newInputStream(file.toPath());
             XWPFDocument document = new XWPFDocument(is)) {
            StringBuilder text = new StringBuilder();
            for (XWPFParagraph para : document.getParagraphs()) {
                text.append(para.getText()).append("\n");
            }
            return text.toString();
        }
    }

    private void applyAnalysis(Resume resume, ResumeAnalysis analysis) {
        resume.setSummary(analysis.getSummary());
        replaceCollection(resume.getSkills(), analysis.getSkills());
        replaceCollection(resume.getTechnologies(), analysis.getTechnologies());
        replaceCollection(resume.getStrengths(), analysis.getStrengths());
        replaceCollection(resume.getWeaknesses(), analysis.getWeaknesses());
        resume.setExperience(analysis.getExperience());
        resume.setProjects(analysis.getProjects());
        resume.setYearsOfExperience(analysis.getYearsOfExperience());
        resume.setCurrentRole(analysis.getCurrentRole());
        resume.setEducationLevel(analysis.getEducationLevel());
        resume.setAiAnalysis(analysis.getFullAnalysis());
    }

    private void replaceCollection(List<String> target, List<String> source) {
        if (target != null) {
            target.clear();
            if (source != null) {
                target.addAll(source);
            }
        }
    }

    private void validateOwnership(Resume resume, String userEmail) {
        if (!resume.getCandidate().getEmail().equals(userEmail)) {
            // Allow admins to access any resume
            User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
            if (user.getRole() != User.UserRole.ADMIN) {
                throw new SecurityException("Access denied");
            }
        }
    }

    private String getFileExtension(String fileName) {
        if (fileName == null || !fileName.contains(".")) return "";
        return fileName.substring(fileName.lastIndexOf('.') + 1);
    }

    public ResumeResponse mapToResponse(Resume resume) {
        return ResumeResponse.builder()
            .id(resume.getId())
            .candidateId(resume.getCandidate().getId())
            .originalFileName(resume.getOriginalFileName())
            .fileType(resume.getFileType())
            .fileSize(resume.getFileSize())
            .summary(resume.getSummary())
            .skills(resume.getSkills())
            .technologies(resume.getTechnologies())
            .strengths(resume.getStrengths())
            .weaknesses(resume.getWeaknesses())
            .experience(resume.getExperience())
            .projects(resume.getProjects())
            .yearsOfExperience(resume.getYearsOfExperience())
            .currentRole(resume.getCurrentRole())
            .educationLevel(resume.getEducationLevel())
            .aiAnalysis(resume.getAiAnalysis())
            .status(resume.getStatus())
            .uploadedAt(resume.getUploadedAt())
            .analyzedAt(resume.getAnalyzedAt())
            .build();
    }
}
