package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.AuthResponse;
import com.vitap.campusevents.dto.ApiDtos.DemoLoginRequest;
import com.vitap.campusevents.dto.ApiDtos.LoginRequest;
import com.vitap.campusevents.dto.ApiDtos.LogoutRequest;
import com.vitap.campusevents.dto.ApiDtos.SessionDto;
import com.vitap.campusevents.dto.ApiDtos.SignupRequest;
import com.vitap.campusevents.dto.ApiDtos.UserDto;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.UserSession;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.UserSessionRepository;
import com.vitap.campusevents.service.PasswordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final CampusUserRepository userRepo;
    private final UserSessionRepository sessionRepo;
    private final PasswordService passwordService;

    public AuthController(
        CampusUserRepository userRepo,
        UserSessionRepository sessionRepo,
        PasswordService passwordService
    ) {
        this.userRepo = userRepo;
        this.sessionRepo = sessionRepo;
        this.passwordService = passwordService;
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        CampusUser user = userRepo.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Invalid email or password."));

        if (!passwordService.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "This account has been suspended by an administrator.");
        }
        if (req.roleChoice() != null && !req.roleChoice().isBlank() && !user.getRole().equals(req.roleChoice())) {
            String label = "admin".equals(user.getRole()) ? "Campus Admin" : "Student / User";
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Role mismatch: this account is registered as " + label + ".");
        }

        return createSession(user);
    }

    @PostMapping("/auth/demo-login")
    public AuthResponse demoLogin(@Valid @RequestBody DemoLoginRequest req) {
        CampusUser user = userRepo.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demo user not found."));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is suspended.");
        }
        return createSession(user);
    }

    @PostMapping("/auth/signup")
    public AuthResponse signup(@Valid @RequestBody SignupRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "An account with this campus email already exists.");
        }

        CampusUser created = new CampusUser();
        created.setId("usr-" + UUID.randomUUID().toString().substring(0, 8));
        created.setName(req.name().trim());
        created.setEmail(email);
        created.setStudentId(req.studentId().trim());
        created.setDepartment(req.department().trim());
        created.setRole("user");
        created.setActive(true);
        created.setPasswordHash(passwordService.hash(req.password()));
        created.setCreatedAt(Instant.now());

        userRepo.save(created);
        return createSession(created);
    }

    @PostMapping("/auth/logout")
    public Map<String, Boolean> logout(@RequestBody(required = false) LogoutRequest req) {
        if (req != null && req.sessionId() != null && !req.sessionId().isBlank()) {
            sessionRepo.deleteById(req.sessionId());
        }
        return Map.of("ok", true);
    }

    @GetMapping("/sessions")
    public List<SessionDto> listSessions() {
        return sessionRepo.findAllByOrderByLoginAtDesc().stream().map(SessionDto::from).toList();
    }

    @DeleteMapping("/sessions/{sessionId}")
    public Map<String, Boolean> kickSession(@PathVariable String sessionId) {
        if (sessionRepo.existsById(sessionId)) {
            sessionRepo.deleteById(sessionId);
        }
        return Map.of("ok", true);
    }

    private AuthResponse createSession(CampusUser user) {
        UserSession session = new UserSession();
        session.setSessionId("ses-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        session.setUser(user);
        session.setLoginAt(Instant.now());
        session.setLastSeenAt(Instant.now());
        sessionRepo.save(session);
        return new AuthResponse(session.getSessionId(), UserDto.from(user));
    }
}
