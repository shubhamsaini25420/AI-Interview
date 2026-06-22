package com.interview.api.controller;

import com.interview.application.dto.request.CreateInterviewRequest;
import com.interview.application.dto.request.SubmitAnswerRequest;
import com.interview.application.dto.response.ApiResponse;
import com.interview.application.dto.response.InterviewResponse;
import com.interview.application.dto.response.QuestionResponse;
import com.interview.application.service.InterviewService;
import com.interview.application.service.InterviewRecordingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/interviews")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Interview", description = "Interview management and conduct")
public class InterviewController {

    private final InterviewService interviewService;
    private final InterviewRecordingService interviewRecordingService;

    @PostMapping
    @Operation(summary = "Create new interview")
    public ResponseEntity<ApiResponse<InterviewResponse>> createInterview(
            @Valid @RequestBody CreateInterviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Interview created",
            interviewService.createInterview(request, userDetails.getUsername())));
    }

    @PostMapping("/{id}/start")
    @Operation(summary = "Start the interview")
    public ResponseEntity<ApiResponse<InterviewResponse>> startInterview(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Interview started",
            interviewService.startInterview(id, userDetails.getUsername())));
    }

    @GetMapping("/{id}/current-question")
    @Operation(summary = "Get current question in the interview")
    public ResponseEntity<ApiResponse<QuestionResponse>> getCurrentQuestion(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            interviewService.getCurrentQuestion(id, userDetails.getUsername())));
    }

    @PostMapping("/{interviewId}/questions/{questionId}/answer")
    @Operation(summary = "Submit answer to current question")
    public ResponseEntity<ApiResponse<QuestionResponse>> submitAnswer(
            @PathVariable UUID interviewId,
            @PathVariable UUID questionId,
            @Valid @RequestBody SubmitAnswerRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Answer submitted",
            interviewService.submitAnswer(interviewId, questionId, request, userDetails.getUsername())));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get interview details")
    public ResponseEntity<ApiResponse<InterviewResponse>> getInterview(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            interviewService.getInterview(id, userDetails.getUsername())));
    }

    @GetMapping("/{id}/questions")
    @Operation(summary = "Get all questions for an interview")
    public ResponseEntity<ApiResponse<List<QuestionResponse>>> getInterviewQuestions(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            interviewService.getInterviewQuestions(id, userDetails.getUsername())));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's interviews")
    public ResponseEntity<ApiResponse<Page<InterviewResponse>>> getMyInterviews(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            interviewService.getCandidateInterviews(userDetails.getUsername(), pageable)));
    }

    @PostMapping(value = "/{id}/recording", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload interview session recording")
    public ResponseEntity<ApiResponse<InterviewResponse>> uploadRecording(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "durationSeconds", required = false) Integer durationSeconds,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Recording saved",
            interviewRecordingService.uploadRecording(id, file, durationSeconds, userDetails.getUsername())));
    }

    @GetMapping("/{id}/recording")
    @Operation(summary = "Download interview session recording")
    public ResponseEntity<byte[]> downloadRecording(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        InterviewRecordingService.RecordingPayload payload =
            interviewRecordingService.getRecording(id, userDetails.getUsername());
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"interview-" + id + ".webm\"")
            .contentType(MediaType.parseMediaType(payload.contentType()))
            .contentLength(payload.data().length)
            .body(payload.data());
    }
}
