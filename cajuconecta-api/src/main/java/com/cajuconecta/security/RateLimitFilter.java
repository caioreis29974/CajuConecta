package com.cajuconecta.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.web.filter.OncePerRequestFilter;

public class RateLimitFilter extends OncePerRequestFilter {
    private static final long WINDOW_MS = 60_000;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();
    private final int multiplier;

    public RateLimitFilter(int multiplier) {
        this.multiplier = Math.max(1, multiplier);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String path = req.getRequestURI();
        String bucket;
        int max;
        if (path.startsWith("/api/auth/")) {
            bucket = "auth";
            max = 20;
        } else if (path.startsWith("/api/ai/")) {
            bucket = "ai";
            max = 20;
        } else {
            bucket = "api";
            max = 300;
        }
        String key = bucket + ":" + req.getRemoteAddr();
        long now = System.currentTimeMillis();
        Deque<Long> dq = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        boolean allowed;
        synchronized (dq) {
            while (!dq.isEmpty() && now - dq.peekFirst() > WINDOW_MS) dq.pollFirst();
            allowed = dq.size() < max * multiplier;
            if (allowed) dq.addLast(now);
        }
        if (hits.size() > 20000) hits.clear();
        if (!allowed) {
            res.setStatus(429);
            res.setContentType("application/json;charset=UTF-8");
            res.setHeader("Retry-After", "60");
            res.getWriter().write("{\"status\":429,\"message\":\"Muitas tentativas. Aguarde um minuto e tente de novo.\"}");
            return;
        }
        chain.doFilter(req, res);
    }
}