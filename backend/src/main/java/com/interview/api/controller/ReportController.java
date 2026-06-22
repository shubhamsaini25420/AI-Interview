package com.interview.api.controller;

import com.interview.application.dto.response.ApiResponse;
import com.interview.application.dto.response.ReportResponse;
import com.interview.application.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Report", description = "Interview report generation")
public class ReportController {

    private final ReportService reportService;

    @PostMapping("/generate/{interviewId}")
    @Operation(summary = "Generate report for an interview")
    public ResponseEntity<ApiResponse<ReportResponse>> generateReport(
            @PathVariable UUID interviewId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Report generated",
            reportService.generateReport(interviewId, userDetails.getUsername())));
    }

    @GetMapping("/{interviewId}")
    @Operation(summary = "Get existing report for an interview")
    public ResponseEntity<ApiResponse<ReportResponse>> getReport(
            @PathVariable UUID interviewId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
            reportService.getReport(interviewId, userDetails.getUsername())));
    }

    @GetMapping("/{interviewId}/pdf")
    @Operation(summary = "Download PDF report")
    public ResponseEntity<byte[]> downloadPdf(
            @PathVariable UUID interviewId,
            @AuthenticationPrincipal UserDetails userDetails) {
        byte[] pdfBytes = reportService.getPdfReport(interviewId, userDetails.getUsername());
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"interview-report-" + interviewId + ".pdf\"")
            .contentType(MediaType.APPLICATION_PDF)
            .body(pdfBytes);
    }
}
