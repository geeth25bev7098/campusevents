package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.*;
import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.EventRegistration;
import com.vitap.campusevents.repository.CampusEventRepository;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.EventRegistrationRepository;
import com.vitap.campusevents.service.SessionAuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class EventController {

    private final CampusEventRepository eventRepo;
    private final CampusUserRepository userRepo;
    private final EventRegistrationRepository regRepo;
    private final SessionAuthService sessionAuth;
    private final SecureRandom random = new SecureRandom();

    public EventController(
        CampusEventRepository eventRepo,
        CampusUserRepository userRepo,
        EventRegistrationRepository regRepo,
        SessionAuthService sessionAuth
    ) {
        this.eventRepo = eventRepo;
        this.userRepo = userRepo;
        this.regRepo = regRepo;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/events")
    public List<EventDto> listEvents(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId
    ) {
        sessionAuth.requireUser(sessionId);
        return eventRepo.findAllByOrderByEventDateAscCreatedAtDesc().stream()
            .map(EventDto::from)
            .toList();
    }

    @PostMapping("/events")
    public EventDto createEvent(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @Valid @RequestBody EventUpsertRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusEvent evt = new CampusEvent();
        evt.setId("evt-" + UUID.randomUUID().toString().substring(0, 8));
        evt.setCreatedAt(Instant.now());
        applyEventFields(evt, req);
        return EventDto.from(eventRepo.save(evt));
    }

    @PutMapping("/events/{id}")
    public EventDto updateEvent(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id,
        @Valid @RequestBody EventUpsertRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusEvent evt = eventRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        applyEventFields(evt, req);
        return EventDto.from(eventRepo.save(evt));
    }

    @PatchMapping("/events/{id}/status")
    public EventDto updateStatus(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id,
        @Valid @RequestBody EventStatusRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusEvent evt = eventRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        evt.setStatus(req.status());
        return EventDto.from(eventRepo.save(evt));
    }

    @DeleteMapping("/events/{id}")
    @Transactional
    public Map<String, Boolean> deleteEvent(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        if (!eventRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found.");
        }
        regRepo.deleteByEvent_Id(id);
        eventRepo.deleteById(id);
        return Map.of("ok", true);
    }

    @GetMapping("/events/{eventId}/participants")
    public List<RegistrationDto> getParticipants(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String eventId
    ) {
        sessionAuth.requireAdmin(sessionId);
        return regRepo.findByEvent_IdOrderByRegisteredAtDesc(eventId).stream()
            .map(RegistrationDto::from)
            .toList();
    }

    @PostMapping("/events/{eventId}/register")
    @Transactional
    public RegistrationDto register(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String eventId,
        @Valid @RequestBody RegisterEventRequest req
    ) {
        CampusUser actor = sessionAuth.requireUser(sessionId);
        boolean isAdmin = "admin".equals(actor.getRole());
        if (!isAdmin && !actor.getId().equals(req.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only register your own account.");
        }
        if (req.adminOverride() && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access required.");
        }

        CampusEvent evt = eventRepo.findById(eventId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        CampusUser user = userRepo.findById(req.userId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if (regRepo.findByEvent_IdAndUser_Id(eventId, user.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Already registered for this event.");
        }

        if (!req.adminOverride()) {
            if (!"Open".equalsIgnoreCase(evt.getStatus())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event registration is " + evt.getStatus() + ".");
            }
            if (regRepo.countByEvent_Id(eventId) >= evt.getCapacity()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event is already full.");
            }
        }

        EventRegistration reg = new EventRegistration();
        reg.setId("reg-" + UUID.randomUUID().toString().substring(0, 8));
        reg.setEvent(evt);
        reg.setUser(user);
        reg.setPassCode(nextPassCode(evt.getPassPrefix()));
        reg.setRegisteredAt(Instant.now());
        reg.setCheckedIn(isAdmin && req.checkedIn());
        return RegistrationDto.from(regRepo.save(reg));
    }

    @DeleteMapping("/events/{eventId}/register/{userId}")
    @Transactional
    public Map<String, Boolean> cancelRegistration(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String eventId,
        @PathVariable String userId
    ) {
        CampusUser actor = sessionAuth.requireUser(sessionId);
        if (!"admin".equals(actor.getRole()) && !actor.getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own registration.");
        }
        EventRegistration reg = regRepo.findByEvent_IdAndUser_Id(eventId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found."));
        regRepo.delete(reg);
        return Map.of("ok", true);
    }

    @PatchMapping("/registrations/{id}/checkin")
    public RegistrationDto toggleCheckIn(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        EventRegistration reg = regRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found."));
        reg.setCheckedIn(!reg.isCheckedIn());
        return RegistrationDto.from(regRepo.save(reg));
    }

    @PostMapping("/events/{eventId}/checkin-by-code")
    @Transactional
    public QrCheckInResponse checkInByEventAndQrCode(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String eventId,
        @Valid @RequestBody QrCheckInRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        String code = extractCodeFromQr(req.code());
        EventRegistration reg = regRepo.findByEvent_IdAndPassCodeIgnoreCase(eventId, code)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "No registration found for QR code \"" + code + "\" in this event."));

        return markPresentAndBuildResponse(reg);
    }

    @PostMapping("/registrations/checkin-by-code")
    @Transactional
    public QrCheckInResponse checkInByGlobalQrCode(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @Valid @RequestBody QrCheckInRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        String code = extractCodeFromQr(req.code());
        EventRegistration reg = regRepo.findByPassCodeIgnoreCase(code)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "No registration found for QR code \"" + code + "\"."));

        return markPresentAndBuildResponse(reg);
    }

    private QrCheckInResponse markPresentAndBuildResponse(EventRegistration reg) {
        boolean already = reg.isCheckedIn();
        if (!already) {
            reg.setCheckedIn(true);
            reg = regRepo.save(reg);
        }
        return new QrCheckInResponse(
            RegistrationDto.from(reg),
            reg.getUser().getName(),
            reg.getUser().getStudentId(),
            reg.getEvent().getTitle(),
            already
        );
    }

    private String extractCodeFromQr(String raw) {
        String s = raw == null ? "" : raw.trim();
        int qIdx = s.indexOf("code=");
        if (qIdx >= 0) {
            String after = s.substring(qIdx + 5);
            int amp = after.indexOf('&');
            return (amp >= 0 ? after.substring(0, amp) : after).trim();
        }
        int slash = s.lastIndexOf('/');
        if (s.startsWith("http") && slash >= 0 && slash < s.length() - 1) {
            return s.substring(slash + 1).trim();
        }
        return s;
    }

    @DeleteMapping("/registrations/{id}")
    public Map<String, Boolean> removeRegistration(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        if (!regRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found.");
        }
        regRepo.deleteById(id);
        return Map.of("ok", true);
    }

    private void applyEventFields(CampusEvent evt, EventUpsertRequest req) {
        evt.setTitle(req.title().trim());
        evt.setCategory(req.category().trim());
        evt.setEventDate(LocalDate.parse(req.date().trim()));
        evt.setStartTime(req.startTime().trim());
        evt.setEndTime(req.endTime().trim());
        evt.setVenue(req.venue().trim());
        evt.setOrganizer(req.organizer().trim());
        evt.setCapacity(Math.max(1, req.capacity()));
        evt.setStatus(req.status().trim());
        evt.setFeatured(req.featured());
        evt.setPassPrefix(req.passPrefix() != null && !req.passPrefix().isBlank() ? req.passPrefix().trim().toUpperCase() : "VITAP");
        evt.setDescription(req.description().trim());
        evt.setHighlights(req.highlights() != null ? req.highlights().trim() : "");
    }

    private String nextPassCode(String prefix) {
        String p = (prefix == null || prefix.isBlank()) ? "VITAP" : prefix;
        for (int i = 0; i < 10; i++) {
            String candidate = p + "-" + (1000 + random.nextInt(9000));
            if (!regRepo.existsByPassCode(candidate)) {
                return candidate;
            }
        }
        return p + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }
}
