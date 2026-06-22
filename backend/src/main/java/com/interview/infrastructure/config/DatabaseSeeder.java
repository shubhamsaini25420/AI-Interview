package com.interview.infrastructure.config;

import com.interview.domain.entity.User;
import com.interview.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Database is empty. Seeding default dev users...");

            userRepository.save(User.builder()
                .email("admin@interview.ai")
                .password(passwordEncoder.encode("Admin@123"))
                .firstName("Platform")
                .lastName("Admin")
                .role(User.UserRole.ADMIN)
                .enabled(true)
                .emailVerified(true)
                .build());

            userRepository.save(User.builder()
                .email("hr@interview.ai")
                .password(passwordEncoder.encode("Hr@123456"))
                .firstName("Sarah")
                .lastName("Johnson")
                .role(User.UserRole.HR)
                .enabled(true)
                .emailVerified(true)
                .build());

            userRepository.save(User.builder()
                .email("candidate@interview.ai")
                .password(passwordEncoder.encode("Demo@123"))
                .firstName("John")
                .lastName("Doe")
                .role(User.UserRole.CANDIDATE)
                .enabled(true)
                .emailVerified(true)
                .build());

            log.info("Seeded demo users for development");
        }
    }
}
