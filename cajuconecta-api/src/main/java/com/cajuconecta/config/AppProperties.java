package com.cajuconecta.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(int minAge, int rateLimitMultiplier, Jwt jwt, Cors cors, Ai ai) {
    public record Jwt(String secret, long accessMinutes, long refreshDays) {}
    public record Cors(List<String> allowedOrigins) {}
    public record Ai(String baseUrl, String apiKey, String model) {}
}
