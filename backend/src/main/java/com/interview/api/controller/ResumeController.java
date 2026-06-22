package com.interview.api.controller;

import com.interview.application.dto.response.ApiResponse;
import com.interview.application.dto.response.ResumeResponse;
import com.interview.application.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/resumes")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Resume", description = "Resume management endpoints")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload resume (PDF/DOCX)")
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Resume uploaded and analysis started",
            resumeService.uploadResume(file, userDetails.getUsername())));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get resume by ID")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            resumeService.getResume(id, userDetails.getUsername())));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's resumes")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getMyResumes(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            resumeService.getCandidateResumes(userDetails.getUsername())));
    }

    @PostMapping("/{id}/reanalyze")
    @Operation(summary = "Re-analyze resume with AI")
    public ResponseEntity<ApiResponse<ResumeResponse>> reanalyzeResume(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Re-analysis started",
            resumeService.reanalyzeResume(id, userDetails.getUsername())));
    }
}
