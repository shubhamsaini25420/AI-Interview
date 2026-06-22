package com.interview.infrastructure.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "AI Interview Platform API",
        version = "1.0.0",
        description = "Enterprise AI-Powered Interview Platform - Complete API Documentation",
        contact = @Contact(name = "Support", email = "support@interview.ai")
    ),
    servers = {
        @Server(url = "/api", description = "Default Server"),
        @Server(url = "http://localhost:8080/api", description = "Local Development")
    }
)
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT"
)
public class SwaggerConfig {
}
