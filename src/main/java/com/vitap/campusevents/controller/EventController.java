package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.*;
import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.EventRegistration;
import com.vitap.campusevents.repository.CampusEventRepository;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.EventRegistrationRepository;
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
    private final SecureRandom random = new SecureRandom();

    public EventController(
        CampusEventRepository eventRepo,
        CampusUserRepository userRepo,
        EventRegistrationRepository regRepo
    ) {
        this.eventRepo = eventRepo;
        this.userRepo = userRepo;
        this.regRepo = regRepo;
    }

    @GetMapping("/events")
    public List<EventDto> listEvents() {
        return eventRepo.findAllByOrderByEventDateAscCreatedAtDesc().stream()
            .map(EventDto::from)
            .toList();
    }

    @PostMapping("/events")
    public EventDto createEvent(@Valid @RequestBody EventUpsertRequest req) {
        CampusEvent evt = new CampusEvent();
        evt.setId("evt-" + UUID.randomUUID().toString().substring(0, 8));
        evt.setCreatedAt(Instant.now());
        applyEventFields(evt, req);
        return EventDto.from(eventRepo.save(evt));
    }

    @PutMapping("/events/{id}")
    public EventDto updateEvent(@PathVariable String id, @Valid @RequestBody EventUpsertRequest req) {
        CampusEvent evt = eventRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        applyEventFields(evt, req);
        return EventDto.from(eventRepo.save(evt));
    }

    @PatchMapping("/events/{id}/status")
    public EventDto updateStatus(@PathVariable String id, @Valid @RequestBody EventStatusRequest req) {
        CampusEvent evt = eventRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        evt.setStatus(req.status());
        return EventDto.from(eventRepo.save(evt));
    }

    @DeleteMapping("/events/{id}")
    @Transactional
    public Map<String, Boolean> deleteEvent(@PathVariable String id) {
        if (!eventRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found.");
        }
        regRepo.deleteByEvent_Id(id);
        eventRepo.deleteById(id);
        return Map.of("ok", true);
    }

    @GetMapping("/events/{eventId}/participants")
    public List<RegistrationDto> getParticipants(@PathVariable String eventId) {
        return regRepo.findByEvent_IdOrderByRegisteredAtDesc(eventId).stream()
            .map(RegistrationDto::from)
            .toList();
    }

    @PostMapping("/events/{eventId}/register")
    @Transactional
    public RegistrationDto register(@PathVariable String eventId, @Valid @RequestBody RegisterEventRequest req) {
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
        reg.setCheckedIn(req.checkedIn());
        return RegistrationDto.from(regRepo.save(reg));
    }

    @DeleteMapping("/events/{eventId}/register/{userId}")
    @Transactional
    public Map<String, Boolean> cancelRegistration(@PathVariable String eventId, @PathVariable String userId) {
        EventRegistration reg = regRepo.findByEvent_IdAndUser_Id(eventId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found."));
        regRepo.delete(reg);
        return Map.of("ok", true);
    }

    @PatchMapping("/registrations/{id}/checkin")
    public RegistrationDto toggleCheckIn(@PathVariable String id) {
        EventRegistration reg = regRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found."));
        reg.setCheckedIn(!reg.isCheckedIn());
        return RegistrationDto.from(regRepo.save(reg));
    }

    @DeleteMapping("/registrations/{id}")
    public Map<String, Boolean> removeRegistration(@PathVariable String id) {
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
