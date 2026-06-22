package com.interview.application.service;



import com.interview.application.dto.request.CodeExecutionRequest;

import com.interview.application.dto.response.CodeExecutionResponse;

import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.stereotype.Service;



import java.io.*;

import java.nio.file.Files;

import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.*;



@Slf4j

@Service

public class CodeExecutionService {



    private static final int MAX_CODE_LENGTH = 65536;

    private static final List<String> BLOCKED_PATTERNS = List.of(

        "runtime.getruntime", "processbuilder", "process.start",

        "os.system", "os.popen", "subprocess", "child_process",

        "require('fs'", "require(\"fs\"", "__import__", "importlib",

        "socket.", "urllib", "http.client", "exec(",

        "eval(", "pickle", "shutil.rmtree",

        "system(", "popen(", "shell=true", "shell: true"

    );



    @Value("${code-execution.timeout-seconds:10}")

    private int timeoutSeconds;



    @Value("${code-execution.max-memory-mb:128}")

    private int maxMemoryMb;



    @Value("${code-execution.max-output-chars:65536}")

    private int maxOutputChars;



    public CodeExecutionResponse executeCode(CodeExecutionRequest request) {

        long startTime = System.currentTimeMillis();



        if (request.getCode() == null || request.getCode().isBlank()) {

            return errorResponse("Code is required", "INVALID_INPUT", startTime);

        }



        if (request.getCode().length() > MAX_CODE_LENGTH) {

            return errorResponse(

                "Code exceeds maximum allowed length of " + MAX_CODE_LENGTH + " characters",

                "CODE_TOO_LARGE", startTime);

        }



        try {

            validateCodeSafety(request.getCode());

            return switch (request.getLanguage().toLowerCase(Locale.ROOT)) {

                case "python" -> executePython(request, startTime);

                case "javascript", "js" -> executeJavaScript(request, startTime);

                case "java" -> executeJava(request, startTime);

                default -> errorResponse("Unsupported language: " + request.getLanguage(),

                    "UNSUPPORTED_LANGUAGE", startTime);

            };

        } catch (SecurityException e) {

            return errorResponse(e.getMessage(), "FORBIDDEN_CODE", startTime);

        } catch (Exception e) {

            log.error("Code execution failed: {}", e.getMessage());

            return errorResponse("Execution failed", "RUNTIME_ERROR", startTime);

        }

    }



    private CodeExecutionResponse executePython(CodeExecutionRequest request, long startTime) throws Exception {

        Path tempDir = Files.createTempDirectory("code_exec_");

        Path codeFile = tempDir.resolve("solution.py");



        try {

            Files.writeString(codeFile, request.getCode());

            String pythonCmd = System.getProperty("os.name").toLowerCase(Locale.ROOT).contains("win")

                ? "python" : "python3";

            ProcessBuilder pb = new ProcessBuilder(pythonCmd, codeFile.toAbsolutePath().toString());

            configureProcess(pb, tempDir);

            return runProcess(pb, request.getStdin(), startTime, "python");

        } finally {

            deleteDirectory(tempDir.toFile());

        }

    }



    private CodeExecutionResponse executeJavaScript(CodeExecutionRequest request, long startTime) throws Exception {

        Path tempDir = Files.createTempDirectory("code_exec_");

        Path codeFile = tempDir.resolve("solution.js");



        try {

            Files.writeString(codeFile, request.getCode());

            ProcessBuilder pb = new ProcessBuilder("node", codeFile.toAbsolutePath().toString());

            configureProcess(pb, tempDir);

            return runProcess(pb, request.getStdin(), startTime, "javascript");

        } finally {

            deleteDirectory(tempDir.toFile());

        }

    }



    private CodeExecutionResponse executeJava(CodeExecutionRequest request, long startTime) throws Exception {

        Path tempDir = Files.createTempDirectory("code_exec_");

        String className = extractJavaClassName(request.getCode());

        Path codeFile = tempDir.resolve(className + ".java");



        try {

            Files.writeString(codeFile, request.getCode());



            ProcessBuilder compileBuilder = new ProcessBuilder(
                "javac", codeFile.toAbsolutePath().toString()
            );
            configureProcess(compileBuilder, tempDir);
            Process compileProcess = compileBuilder.start();
            boolean compiled = compileProcess.waitFor(30, TimeUnit.SECONDS);

            if (!compiled) {
                compileProcess.destroyForcibly();
                return CodeExecutionResponse.builder()
                    .success(false)
                    .error("Compilation Timeout (30s)")
                    .status("COMPILATION_ERROR")
                    .executionTimeMs(System.currentTimeMillis() - startTime)
                    .build();
            }

            if (compileProcess.exitValue() != 0) {
                String compileError = truncate(new String(compileProcess.getErrorStream().readAllBytes(), StandardCharsets.UTF_8));
                return CodeExecutionResponse.builder()

                    .success(false)

                    .error("Compilation Error: " + compileError)

                    .status("COMPILATION_ERROR")

                    .executionTimeMs(System.currentTimeMillis() - startTime)

                    .build();

            }



            ProcessBuilder runBuilder = new ProcessBuilder(

                "java", "-cp", tempDir.toAbsolutePath().toString(),

                "-Xmx" + maxMemoryMb + "m", className

            );

            configureProcess(runBuilder, tempDir);

            return runProcess(runBuilder, request.getStdin(), startTime, "java");

        } finally {

            deleteDirectory(tempDir.toFile());

        }

    }



    private void configureProcess(ProcessBuilder pb, Path workingDir) {

        pb.directory(workingDir.toFile());

        pb.redirectErrorStream(false);

        pb.environment().clear();

        pb.environment().put("PATH", System.getenv().getOrDefault("PATH", ""));

        pb.environment().put("JAVA_HOME", System.getenv().getOrDefault("JAVA_HOME", ""));

        pb.environment().put("LANG", "C.UTF-8");

    }



    private CodeExecutionResponse runProcess(ProcessBuilder pb, String stdin,
                                              long startTime, String language) throws Exception {
        Process process = pb.start();

        if (stdin != null && !stdin.isEmpty()) {
            try (OutputStream os = process.getOutputStream()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
                os.flush();
            }
        }

        try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
            Future<String> stdoutFuture = executor.submit(() ->
                truncate(new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8)));
            Future<String> stderrFuture = executor.submit(() ->
                truncate(new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8)));

            boolean finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);

            if (!finished) {
                process.destroyForcibly();
                return CodeExecutionResponse.builder()
                    .success(false)
                    .error("Time Limit Exceeded (" + timeoutSeconds + "s)")
                    .status("TIME_LIMIT_EXCEEDED")
                    .executionTimeMs(System.currentTimeMillis() - startTime)
                    .language(language)
                    .build();
            }

            String stdout = stdoutFuture.get(5, TimeUnit.SECONDS);
            String stderr = stderrFuture.get(5, TimeUnit.SECONDS);

            long execTime = System.currentTimeMillis() - startTime;
            boolean success = process.exitValue() == 0;

            return CodeExecutionResponse.builder()
                .success(success)
                .output(stdout)
                .error(stderr.isEmpty() ? null : stderr)
                .executionTimeMs(execTime)
                .language(language)
                .status(success ? "ACCEPTED" : "RUNTIME_ERROR")
                .testCasesPassed(success)
                .testCasesTotal(1)
                .testCasesPassedCount(success ? 1 : 0)
                .build();
        }
    }



    private void validateCodeSafety(String code) {

        String normalized = code.toLowerCase(Locale.ROOT);

        for (String pattern : BLOCKED_PATTERNS) {

            if (normalized.contains(pattern)) {

                throw new SecurityException("Code contains restricted operation: " + pattern);

            }

        }

    }



    private String truncate(String value) {

        if (value == null) return "";

        if (value.length() <= maxOutputChars) return value;

        return value.substring(0, maxOutputChars) + "\n...[output truncated]";

    }



    private CodeExecutionResponse errorResponse(String message, String status, long startTime) {

        return CodeExecutionResponse.builder()

            .success(false)

            .error(message)

            .status(status)

            .executionTimeMs(System.currentTimeMillis() - startTime)

            .build();

    }



    private String extractJavaClassName(String code) {

        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(

            "public\\s+class\\s+(\\w+)");

        java.util.regex.Matcher matcher = pattern.matcher(code);

        return matcher.find() ? matcher.group(1) : "Solution";

    }



    private void deleteDirectory(File dir) {

        if (dir.exists()) {

            File[] files = dir.listFiles();

            if (files != null) {

                for (File f : files) {

                    if (f.isDirectory()) deleteDirectory(f);

                    else f.delete();

                }

            }

            dir.delete();

        }

    }

}


