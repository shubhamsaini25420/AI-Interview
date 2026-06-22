package com.interview.infrastructure.config;

import com.interview.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@Profile("prod")
@RequiredArgsConstructor
public class ProdDemoUserDisabler {

    private static final List<String> DEMO_EMAILS = List.of(
        "admin@interview.ai",
        "hr@interview.ai",
        "candidate@interview.ai"
    );

    private final UserRepository userRepository;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void disableDemoAccounts() {
        userRepository.findAll().stream()
            .filter(user -> DEMO_EMAILS.contains(user.getEmail().toLowerCase()))
            .filter(user -> user.isEnabled())
            .forEach(user -> {
                user.setEnabled(false);
                userRepository.save(user);
                log.warn("Disabled demo account in production: {}", user.getEmail());
            });
    }
}
