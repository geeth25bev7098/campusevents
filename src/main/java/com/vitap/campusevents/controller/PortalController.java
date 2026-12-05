package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.*;
import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.PortalSettings;
import com.vitap.campusevents.model.UserSession;
import com.vitap.campusevents.repository.*;
import com.vitap.campusevents.service.GoogleAuthService;
import com.vitap.campusevents.service.SeedDataService;
import com.vitap.campusevents.service.SessionAuthService;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PortalController {

    private final CampusUserRepository userRepo;
    private final CampusEventRepository eventRepo;
    private final EventRegistrationRepository regRepo;
    private final PortalSettingsRepository settingsRepo;
    private final UserSessionRepository sessionRepo;
    private final SeedDataService seedService;
    private final GoogleAuthService googleAuthService;
    private final SessionAuthService sessionAuth;

    public PortalController(
        CampusUserRepository userRepo,
        CampusEventRepository eventRepo,
        EventRegistrationRepository regRepo,
        PortalSettingsRepository settingsRepo,
        UserSessionRepository sessionRepo,
        SeedDataService seedService,
        GoogleAuthService googleAuthService,
        SessionAuthService sessionAuth
    ) {
        this.userRepo = userRepo;
        this.eventRepo = eventRepo;
        this.regRepo = regRepo;
        this.settingsRepo = settingsRepo;
        this.sessionRepo = sessionRepo;
        this.seedService = seedService;
        this.googleAuthService = googleAuthService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/bootstrap")
    @Transactional
    public BootstrapResponse bootstrap(
        @RequestParam(required = false) String sessionId,
        @RequestHeader(value = "X-Session-Id", required = false) String headerSessionId
    ) {
        sessionRepo.deleteByLastSeenAtBefore(Instant.now().minus(60, ChronoUnit.SECONDS));

        String sid = (headerSessionId != null && !headerSessionId.isBlank()) ? headerSessionId : sessionId;
        UserSession activeSession = null;
        if (sid != null && !sid.isBlank()) {
            UserSession ses = sessionRepo.findBySessionId(sid).orElse(null);
            if (ses != null && ses.getUser().isActive()) {
                ses.setLastSeenAt(Instant.now());
                sessionRepo.save(ses);
                activeSession = ses;
            }
        }

        PortalSettings settings = seedService.getOrCreateSettings();
        List<CampusEvent> allEvents = eventRepo.findAllByOrderByEventDateAscCreatedAtDesc();
        long totalEvents = allEvents.size();
        long openEvents = allEvents.stream().filter(e -> "Open".equalsIgnoreCase(e.getStatus())).count();
        long totalRegs = regRepo.count();

        boolean sessionValid = activeSession != null;
        if (!sessionValid) {
            return new BootstrapResponse(
                SettingsDto.from(settings),
                List.of(),
                List.of(),
                List.of(),
                List.of(),
                false,
                "MySQL 8.0 (JPA)",
                googleAuthService.getClientId(),
                totalEvents,
                openEvents,
                totalRegs
            );
        }

        CampusUser current = activeSession.getUser();
        boolean isAdmin = "admin".equals(current.getRole());

        List<UserDto> users = isAdmin
            ? userRepo.findAll().stream().map(UserDto::from).toList()
            : List.of(UserDto.from(current));
        List<EventDto> events = allEvents.stream().map(EventDto::from).toList();
        List<RegistrationDto> regs = regRepo.findAllByOrderByRegisteredAtDesc().stream()
            .map(RegistrationDto::from).toList();
        List<SessionDto> sessions = isAdmin
            ? sessionRepo.findAllByOrderByLoginAtDesc().stream().map(SessionDto::from).toList()
            : List.of();

        return new BootstrapResponse(
            SettingsDto.from(settings),
            users,
            events,
            regs,
            sessions,
            true,
            "MySQL 8.0 (JPA)",
            googleAuthService.getClientId(),
            totalEvents,
            openEvents,
            totalRegs
        );
    }

    @GetMapping("/overview")
    public OverviewResponse overview(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId
    ) {
        sessionAuth.requireAdmin(sessionId);
        List<CampusEvent> events = eventRepo.findAll();
        long totalEvents = events.size();
        long openEvents = events.stream().filter(e -> "Open".equalsIgnoreCase(e.getStatus())).count();
        long totalCapacity = events.stream().mapToLong(CampusEvent::getCapacity).sum();

        var regs = regRepo.findAll();
        long totalParticipants = regs.size();
        long checkedInCount = regs.stream().filter(r -> r.isCheckedIn()).count();
        int fillRate = totalCapacity > 0 ? (int) Math.round((totalParticipants * 100.0) / totalCapacity) : 0;

        List<CampusUser> users = userRepo.findAll();
        long studentCount = users.stream().filter(u -> "user".equals(u.getRole())).count();
        long adminCount = users.stream().filter(u -> "admin".equals(u.getRole())).count();

        return new OverviewResponse(
            totalEvents, openEvents, totalParticipants, checkedInCount,
            totalCapacity, fillRate, studentCount, adminCount
        );
    }

    @GetMapping("/settings")
    public SettingsDto getSettings() {
        return SettingsDto.from(seedService.getOrCreateSettings());
    }

    @PutMapping("/settings")
    public SettingsDto updateSettings(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @Valid @RequestBody SettingsUpdateRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        PortalSettings s = seedService.getOrCreateSettings();
        s.setPageName(req.pageName().trim());
        s.setInstitutionName(req.institutionName().trim());
        s.setCustomDomain(req.customDomain().trim().toLowerCase());
        s.setTagline(req.tagline().trim());
        s.setAnnouncement(req.announcement() != null ? req.announcement().trim() : "");
        return SettingsDto.from(settingsRepo.save(s));
    }

    @PostMapping("/admin/reset-seed")
    public Map<String, Boolean> resetSeed(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId
    ) {
        sessionAuth.requireAdmin(sessionId);
        seedService.resetSeedData();
        return Map.of("ok", true);
    }
}
