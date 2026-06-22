package com.interview.api.controller;

import com.interview.application.dto.request.CodeExecutionRequest;
import com.interview.application.dto.response.ApiResponse;
import com.interview.application.dto.response.CodeExecutionResponse;
import com.interview.application.service.CodeExecutionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/code")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Code Execution", description = "Online code execution engine")
public class CodeController {

    private final CodeExecutionService codeExecutionService;

    @PostMapping("/execute")
    @Operation(summary = "Execute code (Java, Python, JavaScript)")
    public ResponseEntity<ApiResponse<CodeExecutionResponse>> executeCode(
            @Valid @RequestBody CodeExecutionRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
            codeExecutionService.executeCode(request)));
    }

    @GetMapping("/languages")
    @Operation(summary = "Get supported programming languages")
    public ResponseEntity<ApiResponse<Object>> getSupportedLanguages() {
        return ResponseEntity.ok(ApiResponse.success(
            java.util.List.of(
                java.util.Map.of("id", "java", "name", "Java", "version", "21"),
                java.util.Map.of("id", "python", "name", "Python", "version", "3.x"),
                java.util.Map.of("id", "javascript", "name", "JavaScript", "version", "Node.js")
            )
        ));
    }
}
