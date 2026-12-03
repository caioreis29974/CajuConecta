package com.cajuconecta.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class Dto {
    private Dto() {}

    public record InterestDto(Long id, String name, String emoji) {}

    public record UserDto(UUID id, String name, String email, LocalDate birthDate, int age, String city,
                          String neighborhood, Double latitude, Double longitude, String bio,
                          List<InterestDto> interests) {}

    public record PublicUserDto(UUID id, String name, int age, String city, String neighborhood, String bio,
                                List<InterestDto> interests) {}

    public record PersonSuggestion(PublicUserDto user, Double distanceKm, List<InterestDto> sharedInterests) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).{8,72}$",
                    message = "A senha deve ter de 8 a 72 caracteres, com letras e números.") String password,
            @NotNull @Past LocalDate birthDate,
            @Size(max = 80) String city,
            @Size(max = 80) String neighborhood,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
            @Size(max = 30) List<Long> interestIds) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank @Size(max = 72) String password) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record AuthResponse(String accessToken, String refreshToken, long expiresInSeconds, UserDto user) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @Size(max = 500) String bio,
            @Size(max = 80) String city,
            @Size(max = 80) String neighborhood,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude) {}

    public record InterestIdsRequest(@NotNull @Size(max = 30) List<Long> interestIds) {}

    public record GroupRequest(
            @NotBlank @Size(min = 3, max = 100) String name,
            @Size(max = 1000) String description,
            @Size(max = 80) String city,
            @Size(max = 80) String neighborhood,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
            @Size(max = 15) List<Long> interestIds) {}

    public record GroupDto(UUID id, String name, String description, String city, String neighborhood,
                           String ownerName, int memberCount, boolean member, boolean owner,
                           List<InterestDto> interests, int sharedCount, Double distanceKm) {}

    public record ServiceRequest(
            @NotNull com.cajuconecta.domain.ServiceType type,
            @NotBlank @Size(min = 3, max = 120) String title,
            @NotBlank @Size(min = 10, max = 2000) String description,
            @NotBlank @Size(max = 60) String category,
            @Size(max = 80) String city,
            @Size(max = 80) String neighborhood,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude) {}

    public record ServiceDto(UUID id, String type, String title, String description, String category, String city,
                             String neighborhood, boolean active, Instant createdAt, PublicUserDto author,
                             Double distanceKm, boolean mine) {}

    public record SendMessageRequest(@NotBlank @Size(max = 1000) String content) {}

    public record MessageDto(UUID id, UUID senderId, UUID recipientId, String content, Instant createdAt,
                             boolean mine) {}

    public record ConversationDto(PublicUserDto user, String lastMessage, Instant lastAt, boolean lastMine,
                                  long unread) {}

    public record MeetupRequest(
            @NotBlank @Size(min = 3, max = 120) String title,
            @Size(max = 1000) String description,
            @NotBlank @Size(max = 160) String locationName,
            @Size(max = 80) String city,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
            @NotNull Instant startsAt,
            UUID groupId,
            @Min(2) @Max(500) Integer maxParticipants) {}

    public record MeetupDto(UUID id, String title, String description, String locationName, String city,
                            Double latitude, Double longitude, Instant startsAt, UUID groupId, String groupName,
                            UUID creatorId, String creatorName, long attendeeCount, boolean confirmed,
                            Integer maxParticipants, boolean cancelled, boolean mine, Double distanceKm) {}

    public record AiAssistRequest(@NotBlank @Size(max = 500) String message, @Size(max = 40) String screen) {}

    public record AiImproveRequest(@NotBlank @Size(max = 120) String title, @NotBlank @Size(max = 800) String text,
                                   @Size(max = 10) String type) {}

    public record AiReply(String reply) {}

    public record ErrorResponse(int status, String message, Map<String, String> fields, Instant timestamp) {}
}
