package com.interview.infrastructure.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret",
            "test-secret-key-for-unit-tests-must-be-256-bits-long-abcdefghijklmnop");
        ReflectionTestUtils.setField(tokenProvider, "jwtExpiration", 3600000L);
        ReflectionTestUtils.setField(tokenProvider, "refreshExpiration", 86400000L);
    }

    @Test
    void generatesAccessAndRefreshTokensWithDifferentTypes() {
        User userDetails = new User("user@test.com", "password", List.of());

        String accessToken = tokenProvider.generateToken(userDetails);
        String refreshToken = tokenProvider.generateRefreshToken(userDetails);

        assertEquals("access", tokenProvider.extractTokenType(accessToken));
        assertEquals("refresh", tokenProvider.extractTokenType(refreshToken));
        assertTrue(tokenProvider.isTokenValid(accessToken, userDetails));
        assertTrue(tokenProvider.isRefreshTokenValid(refreshToken, userDetails));
        assertFalse(tokenProvider.isRefreshTokenValid(accessToken, userDetails));
        assertFalse(tokenProvider.isTokenValid(refreshToken, userDetails));
    }

    @Test
    void rejectsTamperedToken() {
        User userDetails = new User("user@test.com", "password", List.of());
        String token = tokenProvider.generateToken(userDetails);
        String tampered = token.substring(0, token.length() - 4) + "xxxx";

        assertFalse(tokenProvider.isTokenValid(tampered, userDetails));
    }
}
