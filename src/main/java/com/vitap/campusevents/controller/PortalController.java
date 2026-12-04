package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.*;
import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.PortalSettings;
import com.vitap.campusevents.model.UserSession;
import com.vitap.campusevents.repository.*;
import com.vitap.campusevents.service.SeedDataService;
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

    public PortalController(
        CampusUserRepository userRepo,
        CampusEventRepository eventRepo,
        EventRegistrationRepository regRepo,
        PortalSettingsRepository settingsRepo,
        UserSessionRepository sessionRepo,
        SeedDataService seedService
    ) {
        this.userRepo = userRepo;
        this.eventRepo = eventRepo;
        this.regRepo = regRepo;
        this.settingsRepo = settingsRepo;
        this.sessionRepo = sessionRepo;
        this.seedService = seedService;
    }

    @GetMapping("/bootstrap")
    @Transactional
    public BootstrapResponse bootstrap(@RequestParam(required = false) String sessionId) {
        sessionRepo.deleteByLastSeenAtBefore(Instant.now().minus(60, ChronoUnit.SECONDS));

        boolean sessionValid = false;
        if (sessionId != null && !sessionId.isBlank()) {
            UserSession ses = sessionRepo.findBySessionId(sessionId).orElse(null);
            if (ses != null && ses.getUser().isActive()) {
                ses.setLastSeenAt(Instant.now());
                sessionRepo.save(ses);
                sessionValid = true;
            }
        }

        PortalSettings settings = seedService.getOrCreateSettings();
        List<UserDto> users = userRepo.findAll().stream().map(UserDto::from).toList();
        List<EventDto> events = eventRepo.findAllByOrderByEventDateAscCreatedAtDesc().stream()
            .map(EventDto::from).toList();
        List<RegistrationDto> regs = regRepo.findAllByOrderByRegisteredAtDesc().stream()
            .map(RegistrationDto::from).toList();
        List<SessionDto> sessions = sessionRepo.findAllByOrderByLoginAtDesc().stream()
            .map(SessionDto::from).toList();

        return new BootstrapResponse(
            SettingsDto.from(settings), users, events, regs, sessions, sessionValid, "MySQL 8.0 (JPA)"
        );
    }

    @GetMapping("/overview")
    public OverviewResponse overview() {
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
    public SettingsDto updateSettings(@Valid @RequestBody SettingsUpdateRequest req) {
        PortalSettings s = seedService.getOrCreateSettings();
        s.setPageName(req.pageName().trim());
        s.setInstitutionName(req.institutionName().trim());
        s.setCustomDomain(req.customDomain().trim().toLowerCase());
        s.setTagline(req.tagline().trim());
        s.setAnnouncement(req.announcement() != null ? req.announcement().trim() : "");
        return SettingsDto.from(settingsRepo.save(s));
    }

    @PostMapping("/admin/reset-seed")
    public Map<String, Boolean> resetSeed() {
        seedService.resetSeedData();
        return Map.of("ok", true);
    }
}
