package com.interview.infrastructure.config;

import com.interview.domain.entity.User;
import com.interview.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@Profile("prod")
@RequiredArgsConstructor
public class BootstrapAdminConfig {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap-admin.password:}")
    private String adminPassword;

    @Value("${app.bootstrap-admin.first-name:Admin}")
    private String firstName;

    @Value("${app.bootstrap-admin.last-name:User}")
    private String lastName;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void bootstrapAdminIfConfigured() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            return;
        }

        String email = adminEmail.trim().toLowerCase();
        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            return;
        }

        User admin = User.builder()
            .email(email)
            .password(passwordEncoder.encode(adminPassword))
            .firstName(firstName)
            .lastName(lastName)
            .role(User.UserRole.ADMIN)
            .enabled(true)
            .emailVerified(true)
            .build();

        userRepository.save(admin);
        log.info("Bootstrap admin account created: {}", email);
    }
}
