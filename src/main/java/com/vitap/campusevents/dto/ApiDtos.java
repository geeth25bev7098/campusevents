package com.vitap.campusevents.dto;

import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.EventRegistration;
import com.vitap.campusevents.model.PortalSettings;
import com.vitap.campusevents.model.UserSession;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.util.List;

public final class ApiDtos {

    private ApiDtos() {}

    /* ---- Response DTOs ---- */

    public record UserDto(
        String id,
        String name,
        String email,
        String studentId,
        String department,
        String role,
        boolean active,
        String authProvider,
        Instant createdAt
    ) {
        public static UserDto from(CampusUser u) {
            return new UserDto(
                u.getId(), u.getName(), u.getEmail(),
                u.getStudentId(), u.getDepartment(),
                u.getRole(), u.isActive(), u.getAuthProvider(), u.getCreatedAt()
            );
        }
    }

    public record EventDto(
        String id,
        String title,
        String category,
        String date,
        String startTime,
        String endTime,
        String venue,
        String organizer,
        int capacity,
        String status,
        boolean featured,
        String passPrefix,
        String description,
        String highlights
    ) {
        public static EventDto from(CampusEvent e) {
            return new EventDto(
                e.getId(), e.getTitle(), e.getCategory(),
                e.getEventDate().toString(), e.getStartTime(), e.getEndTime(),
                e.getVenue(), e.getOrganizer(), e.getCapacity(),
                e.getStatus(), e.isFeatured(), e.getPassPrefix(),
                e.getDescription(), e.getHighlights()
            );
        }
    }

    public record RegistrationDto(
        String id,
        String eventId,
        String userId,
        String passCode,
        Instant registeredAt,
        boolean checkedIn
    ) {
        public static RegistrationDto from(EventRegistration r) {
            return new RegistrationDto(
                r.getId(), r.getEvent().getId(), r.getUser().getId(),
                r.getPassCode(), r.getRegisteredAt(), r.isCheckedIn()
            );
        }
    }

    public record SettingsDto(
        String pageName,
        String institutionName,
        String customDomain,
        String tagline,
        String announcement
    ) {
        public static SettingsDto from(PortalSettings s) {
            return new SettingsDto(
                s.getPageName(), s.getInstitutionName(), s.getCustomDomain(),
                s.getTagline(), s.getAnnouncement()
            );
        }
    }

    public record SessionDto(
        String sessionId,
        String userId,
        Instant loginAt
    ) {
        public static SessionDto from(UserSession s) {
            return new SessionDto(s.getSessionId(), s.getUser().getId(), s.getLoginAt());
        }
    }

    public record BootstrapResponse(
        SettingsDto settings,
        List<UserDto> users,
        List<EventDto> events,
        List<RegistrationDto> registrations,
        List<SessionDto> activeSessions,
        boolean sessionValid,
        String databaseEngine,
        String googleClientId,
        long totalEventCount,
        long openEventCount,
        long totalRegistrationCount
    ) {}

    public record AuthResponse(
        String sessionId,
        UserDto user
    ) {}

    public record OverviewResponse(
        long totalEvents,
        long openEvents,
        long totalParticipants,
        long checkedInCount,
        long totalCapacity,
        int fillRatePercent,
        long studentCount,
        long adminCount
    ) {}

    /* ---- Request DTOs ---- */

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password,
        String roleChoice
    ) {}

    public record GoogleLoginRequest(
        @NotBlank String idToken,
        String roleChoice
    ) {}

    public record UpdateProfileRequest(
        @NotBlank String name,
        @NotBlank String studentId,
        @NotBlank String department
    ) {}

    public record SignupRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank String studentId,
        @NotBlank String department,
        @NotBlank String password
    ) {}

    public record LogoutRequest(String sessionId) {}

    public record EventUpsertRequest(
        @NotBlank String title,
        @NotBlank String category,
        @NotBlank String date,
        @NotBlank String startTime,
        @NotBlank String endTime,
        @NotBlank String venue,
        @NotBlank String organizer,
        @Min(1) int capacity,
        @NotBlank String status,
        boolean featured,
        String passPrefix,
        @NotBlank String description,
        String highlights
    ) {}

    public record EventStatusRequest(@NotBlank String status) {}

    public record RegisterEventRequest(
        @NotBlank String userId,
        boolean checkedIn,
        boolean adminOverride
    ) {}

    public record QrCheckInRequest(@NotBlank String code) {}

    public record QrCheckInResponse(
        RegistrationDto registration,
        String userName,
        String studentId,
        String eventTitle,
        boolean alreadyCheckedIn
    ) {}

    public record CreateUserRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank String studentId,
        @NotBlank String department,
        @NotBlank String role,
        @NotBlank String password
    ) {}

    public record SettingsUpdateRequest(
        @NotBlank String pageName,
        @NotBlank String institutionName,
        @NotBlank String customDomain,
        @NotBlank String tagline,
        String announcement
    ) {}
}
