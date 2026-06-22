package com.interview.application.service;

import com.interview.application.dto.request.CodeExecutionRequest;
import com.interview.application.dto.response.CodeExecutionResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class CodeExecutionServiceTest {

    private CodeExecutionService codeExecutionService;

    @BeforeEach
    void setUp() {
        codeExecutionService = new CodeExecutionService();
        ReflectionTestUtils.setField(codeExecutionService, "timeoutSeconds", 5);
        ReflectionTestUtils.setField(codeExecutionService, "maxMemoryMb", 128);
        ReflectionTestUtils.setField(codeExecutionService, "maxOutputChars", 1024);
    }

    @Test
    void rejectsEmptyCode() {
        CodeExecutionRequest request = new CodeExecutionRequest();
        request.setLanguage("python");
        request.setCode("   ");

        CodeExecutionResponse response = codeExecutionService.executeCode(request);

        assertFalse(response.isSuccess());
        assertEquals("INVALID_INPUT", response.getStatus());
    }

    @Test
    void rejectsDangerousPythonPatterns() {
        CodeExecutionRequest request = new CodeExecutionRequest();
        request.setLanguage("python");
        request.setCode("import os\nos.system('echo hacked')");

        CodeExecutionResponse response = codeExecutionService.executeCode(request);

        assertFalse(response.isSuccess());
        assertEquals("FORBIDDEN_CODE", response.getStatus());
    }

    @Test
    void rejectsOversizedCode() {
        CodeExecutionRequest request = new CodeExecutionRequest();
        request.setLanguage("javascript");
        request.setCode("x".repeat(70000));

        CodeExecutionResponse response = codeExecutionService.executeCode(request);

        assertFalse(response.isSuccess());
        assertEquals("CODE_TOO_LARGE", response.getStatus());
    }
}
