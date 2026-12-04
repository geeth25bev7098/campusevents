package com.vitap.campusevents.service;

import com.vitap.campusevents.model.CampusEvent;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.EventRegistration;
import com.vitap.campusevents.model.PortalSettings;
import com.vitap.campusevents.repository.CampusEventRepository;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.EventRegistrationRepository;
import com.vitap.campusevents.repository.PortalSettingsRepository;
import com.vitap.campusevents.repository.UserSessionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class SeedDataService implements CommandLineRunner {

    private final PortalSettingsRepository settingsRepo;
    private final CampusUserRepository userRepo;
    private final CampusEventRepository eventRepo;
    private final EventRegistrationRepository regRepo;
    private final UserSessionRepository sessionRepo;
    private final PasswordService passwordService;

    public SeedDataService(
        PortalSettingsRepository settingsRepo,
        CampusUserRepository userRepo,
        CampusEventRepository eventRepo,
        EventRegistrationRepository regRepo,
        UserSessionRepository sessionRepo,
        PasswordService passwordService
    ) {
        this.settingsRepo = settingsRepo;
        this.userRepo = userRepo;
        this.eventRepo = eventRepo;
        this.regRepo = regRepo;
        this.sessionRepo = sessionRepo;
        this.passwordService = passwordService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepo.count() == 0 && eventRepo.count() == 0) {
            seedAll();
        } else if (!settingsRepo.existsById(1)) {
            settingsRepo.save(defaultSettings());
        }
    }

    @Transactional
    public void resetSeedData() {
        sessionRepo.deleteAll();
        regRepo.deleteAll();
        eventRepo.deleteAll();
        userRepo.deleteAll();
        settingsRepo.deleteAll();
        seedAll();
    }

    public PortalSettings getOrCreateSettings() {
        return settingsRepo.findById(1).orElseGet(() -> settingsRepo.save(defaultSettings()));
    }

    private PortalSettings defaultSettings() {
        PortalSettings s = new PortalSettings();
        s.setId(1);
        s.setPageName("VIT AP");
        s.setInstitutionName("VIT AP");
        s.setCustomDomain("events.vitap.ac.in");
        s.setTagline("Official Campus Events & Student Life Portal");
        s.setAnnouncement("Spring Semester Event Registrations are now open — reserve your seat early!");
        return s;
    }

    private void seedAll() {
        settingsRepo.save(defaultSettings());

        CampusUser admin = user("usr-admin-1", "Dr. Elena Vance", "admin@vitap.ac.in", "admin123", "admin", "STAFF-001", "Office of Student Affairs");
        CampusUser stu1  = user("usr-stu-1", "Alex Chen", "alex.chen@vitap.ac.in", "student123", "user", "VITAP-2026-1042", "Computer Science · Junior");
        CampusUser stu2  = user("usr-stu-2", "Maya Patel", "maya.patel@vitap.ac.in", "student123", "user", "VITAP-2026-1189", "Architecture · Senior");
        CampusUser stu3  = user("usr-stu-3", "Jordan Brooks", "jordan.brooks@vitap.ac.in", "student123", "user", "VITAP-2026-0874", "Economics · Sophomore");
        CampusUser stu4  = user("usr-stu-4", "Sofia Alvarez", "sofia.alvarez@vitap.ac.in", "student123", "user", "VITAP-2026-1320", "Biomedical Engineering · Junior");
        userRepo.saveAll(List.of(admin, stu1, stu2, stu3, stu4));

        CampusEvent evt1 = event("evt-1", "VIT AP Winter Hackathon 2026", "Tech & Innovation", "2026-12-12", "09:00", "20:00",
            "Turing Innovation Hall, Atrium", "ACM & Robotics Guild", 120, "Open", true, "VITAP",
            "A full-day campus buildathon bringing together engineers, designers, and researchers to prototype civic and campus tools.",
            "Mentorship hours, complimentary meals, hardware lab access, and $3,000 in student project grants.");
        CampusEvent evt2 = event("evt-2", "Annual Symphony & Chamber Gala", "Arts & Culture", "2026-12-15", "19:00", "21:30",
            "Founders Auditorium", "Conservatory of Music", 250, "Open", true, "VITAP",
            "An evening showcase performed by the VIT AP Symphony Orchestra and student chamber ensembles in the main hall.",
            "Doors open at 6:30 PM. Formal or smart-casual attire recommended. Student ID pass required at entry.");
        CampusEvent evt3 = event("evt-3", "AI & Ethics Symposium: Beyond 2026", "Academic", "2026-12-18", "14:00", "17:00",
            "Meridian Lecture Hall 204", "Department of Philosophy & CS", 80, "Open", false, "VITAP",
            "Faculty keynote panels and open student Q&A examining trustworthy AI deployment, academic integrity, and public policy.",
            "Includes afternoon coffee reception and digital reading packet for all registered attendees.");
        CampusEvent evt4 = event("evt-4", "Spring Internship & Career Expo", "Career", "2027-01-14", "10:00", "16:00",
            "Student Union Grand Ballroom", "Career Development Center", 300, "Open", true, "VITAP",
            "Meet 45+ engineering, finance, healthcare, and design recruiters hiring for Summer 2027 internships and full-time roles.",
            "On-site resume reviews and LinkedIn portrait booth available in Ballroom Mezzanine.");
        CampusEvent evt5 = event("evt-5", "Varsity Intramural Basketball Finals", "Sports", "2026-12-20", "18:00", "21:00",
            "VIT AP Fieldhouse Arena", "Campus Athletics Board", 180, "Open", false, "VITAP",
            "Championship doubleheader featuring the top intramural men’s and women’s squads competing for the VIT AP Cup.",
            "Half-time student shootout challenge and complimentary rally towels for the first 100 fans.");
        CampusEvent evt6 = event("evt-6", "Design Systems & Typography Workshop", "Workshop", "2026-12-10", "15:30", "17:30",
            "Design Studio B-12", "Visual Arts Collective", 30, "Open", false, "VITAP",
            "Hands-on session exploring editorial grids, accessible color contrast, and component tokens for campus publications.",
            "Limited to 30 seats. Bring your laptop; starter Figma & CSS token kits provided.");
        eventRepo.saveAll(List.of(evt1, evt2, evt3, evt4, evt5, evt6));

        regRepo.saveAll(List.of(
            reg("reg-1", evt1, stu1, "VITAP-1042", true),
            reg("reg-2", evt1, stu2, "VITAP-1189", false),
            reg("reg-3", evt1, stu4, "VITAP-1320", false),
            reg("reg-4", evt2, stu2, "VITAP-2189", false),
            reg("reg-5", evt2, stu3, "VITAP-2874", false),
            reg("reg-6", evt4, stu1, "VITAP-4042", false),
            reg("reg-7", evt6, stu2, "VITAP-6189", true),
            reg("reg-8", evt6, stu3, "VITAP-6874", false)
        ));
    }

    private CampusUser user(String id, String name, String email, String rawPass, String role, String studentId, String dept) {
        CampusUser u = new CampusUser();
        u.setId(id);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordService.hash(rawPass));
        u.setRole(role);
        u.setStudentId(studentId);
        u.setDepartment(dept);
        u.setActive(true);
        u.setCreatedAt(Instant.now());
        return u;
    }

    private CampusEvent event(
        String id, String title, String category, String date, String start, String end,
        String venue, String organizer, int capacity, String status, boolean featured, String passPrefix,
        String description, String highlights
    ) {
        CampusEvent e = new CampusEvent();
        e.setId(id);
        e.setTitle(title);
        e.setCategory(category);
        e.setEventDate(LocalDate.parse(date));
        e.setStartTime(start);
        e.setEndTime(end);
        e.setVenue(venue);
        e.setOrganizer(organizer);
        e.setCapacity(capacity);
        e.setStatus(status);
        e.setFeatured(featured);
        e.setPassPrefix(passPrefix);
        e.setDescription(description);
        e.setHighlights(highlights);
        e.setCreatedAt(Instant.now());
        return e;
    }

    private EventRegistration reg(String id, CampusEvent event, CampusUser user, String passCode, boolean checkedIn) {
        EventRegistration r = new EventRegistration();
        r.setId(id);
        r.setEvent(event);
        r.setUser(user);
        r.setPassCode(passCode);
        r.setCheckedIn(checkedIn);
        r.setRegisteredAt(Instant.now());
        return r;
    }
}
