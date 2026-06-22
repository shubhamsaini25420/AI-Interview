package com.interview.infrastructure.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@Profile("prod")
public class ProductionSecurityValidator {

    private static final Logger log = LoggerFactory.getLogger(ProductionSecurityValidator.class);

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Value("${ai.openai.api-key:}")
    private String openAiApiKey;

    @EventListener(ApplicationReadyEvent.class)
    public void validateProductionConfig() {
        if (jwtSecret == null || jwtSecret.isBlank() || jwtSecret.length() < 32
            || jwtSecret.contains("your-super-secret") || jwtSecret.contains("must-be-at-least")) {
            throw new IllegalStateException(
                "Production requires a strong JWT_SECRET (min 32 characters) via environment variable");
        }
        if (openAiApiKey == null || openAiApiKey.isBlank()
            || openAiApiKey.startsWith("demo") || openAiApiKey.equals("your-openai-api-key")) {
            log.warn("OPENAI_API_KEY is not configured — AI features will return errors in production");
        }
    }
}
