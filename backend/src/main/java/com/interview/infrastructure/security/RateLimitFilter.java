package com.interview.infrastructure.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interview.application.dto.response.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final Map<String, WindowCounter> COUNTERS = new ConcurrentHashMap<>();

    @Value("${rate-limit.auth.requests:10}")
    private int authRequestsPerWindow;

    @Value("${rate-limit.auth.window-seconds:60}")
    private int authWindowSeconds;

    @Value("${rate-limit.code.requests:30}")
    private int codeRequestsPerWindow;

    @Value("${rate-limit.code.window-seconds:60}")
    private int codeWindowSeconds;

    private final ObjectMapper objectMapper;

    public RateLimitFilter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();
        String clientKey = resolveClientKey(request);

        Integer limit = null;
        Integer windowSeconds = null;

        if (path.endsWith("/auth/login") || path.endsWith("/auth/register")) {
            limit = authRequestsPerWindow;
            windowSeconds = authWindowSeconds;
        } else if (path.endsWith("/code/execute")) {
            limit = codeRequestsPerWindow;
            windowSeconds = codeWindowSeconds;
        }

        if (limit != null && !allowRequest(clientKey + ":" + path, limit, windowSeconds * 1000L)) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            objectMapper.writeValue(response.getWriter(),
                ApiResponse.error("Too many requests. Please try again later."));
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String resolveClientKey(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private boolean allowRequest(String key, int maxRequests, long windowMs) {
        if (COUNTERS.size() > 10000) {
            long now = System.currentTimeMillis();
            COUNTERS.entrySet().removeIf(entry -> now - entry.getValue().windowStartMs > 10 * 60 * 1000L);
            if (COUNTERS.size() > 10000) {
                COUNTERS.clear();
            }
        }
        WindowCounter counter = COUNTERS.computeIfAbsent(key, k -> new WindowCounter());
        return counter.tryConsume(maxRequests, windowMs);
    }

    private static final class WindowCounter {
        private final AtomicInteger count = new AtomicInteger(0);
        private volatile long windowStartMs = System.currentTimeMillis();

        synchronized boolean tryConsume(int maxRequests, long windowMs) {
            long now = System.currentTimeMillis();
            if (now - windowStartMs >= windowMs) {
                count.set(0);
                windowStartMs = now;
            }
            return count.incrementAndGet() <= maxRequests;
        }
    }
}
