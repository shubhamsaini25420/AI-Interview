package com.interview.application.service;

import com.interview.application.dto.response.InterviewResponse;
import com.interview.domain.entity.Interview;
import com.interview.domain.entity.User;
import com.interview.domain.repository.InterviewRepository;
import com.interview.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewRecordingService {

    private static final long MAX_RECORDING_BYTES = 150L * 1024 * 1024;
    private static final List<String> ALLOWED_TYPES = List.of(
        "video/webm", "video/x-matroska", "video/mp4", "application/octet-stream"
    );

    private final InterviewRepository interviewRepository;
    private final UserRepository userRepository;
    private final InterviewService interviewService;

    @Value("${storage.upload-dir:uploads}")
    private String uploadDir;

    @Transactional
    public InterviewResponse uploadRecording(UUID interviewId, MultipartFile file,
                                           Integer durationSeconds, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Recording file is empty");
        }
        if (file.getSize() > MAX_RECORDING_BYTES) {
            throw new IllegalArgumentException("Recording exceeds maximum size of 150MB");
        }

        String contentType = file.getContentType();
        if (contentType != null) {
            String baseType = contentType.split(";")[0].trim().toLowerCase();
            if (!ALLOWED_TYPES.contains(baseType)) {
                throw new IllegalArgumentException("Unsupported recording format: " + contentType);
            }
        }

        try {
            Path recordingsDir = Paths.get(uploadDir).toAbsolutePath().normalize().resolve("recordings");
            Files.createDirectories(recordingsDir);

            String extension = resolveExtension(file.getOriginalFilename(), contentType);
            Path targetPath = recordingsDir.resolve(interviewId + extension).normalize();
            if (!targetPath.startsWith(recordingsDir)) {
                throw new SecurityException("Invalid recording path");
            }

            file.transferTo(targetPath.toFile());

            interview.setRecordingFilePath(targetPath.toString());
            interview.setRecordingSizeBytes(file.getSize());
            if (durationSeconds != null && durationSeconds > 0) {
                interview.setRecordingDurationSeconds(durationSeconds);
            }
            interview = interviewRepository.save(interview);

            log.info("Interview recording saved: {} ({} bytes)", interviewId, file.getSize());
            return interviewService.mapToResponse(interview);
        } catch (IOException e) {
            throw new RuntimeException("Failed to save interview recording");
        }
    }

    @Transactional(readOnly = true)
    public RecordingPayload getRecording(UUID interviewId, String userEmail) {
        Interview interview = getInterviewForUser(interviewId, userEmail);

        if (interview.getRecordingFilePath() == null) {
            throw new IllegalArgumentException("No recording available for this interview");
        }

        try {
            Path path = Paths.get(interview.getRecordingFilePath());
            if (!Files.exists(path)) {
                throw new IllegalArgumentException("Recording file not found");
            }
            byte[] data = Files.readAllBytes(path);
            String contentType = path.toString().endsWith(".mp4") ? "video/mp4" : "video/webm";
            return new RecordingPayload(data, contentType, interview.getRecordingSizeBytes());
        } catch (IOException e) {
            throw new RuntimeException("Failed to read interview recording");
        }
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

    private String resolveExtension(String originalFilename, String contentType) {
        if (originalFilename != null && originalFilename.contains(".")) {
            String ext = originalFilename.substring(originalFilename.lastIndexOf('.')).toLowerCase();
            if (ext.equals(".webm") || ext.equals(".mp4")) {
                return ext;
            }
        }
        if ("video/mp4".equals(contentType)) {
            return ".mp4";
        }
        return ".webm";
    }

    public record RecordingPayload(byte[] data, String contentType, Long sizeBytes) {}
}
