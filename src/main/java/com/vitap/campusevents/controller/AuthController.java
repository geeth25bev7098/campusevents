package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.AuthResponse;
import com.vitap.campusevents.dto.ApiDtos.GoogleLoginRequest;
import com.vitap.campusevents.dto.ApiDtos.LoginRequest;
import com.vitap.campusevents.dto.ApiDtos.LogoutRequest;
import com.vitap.campusevents.dto.ApiDtos.SessionDto;
import com.vitap.campusevents.dto.ApiDtos.SignupRequest;
import com.vitap.campusevents.dto.ApiDtos.UpdateProfileRequest;
import com.vitap.campusevents.dto.ApiDtos.UserDto;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.UserSession;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.UserSessionRepository;
import com.vitap.campusevents.service.GoogleAuthService;
import com.vitap.campusevents.service.PasswordService;
import com.vitap.campusevents.service.SessionAuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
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
    private final GoogleAuthService googleAuthService;
    private final SessionAuthService sessionAuth;

    public AuthController(
        CampusUserRepository userRepo,
        UserSessionRepository sessionRepo,
        PasswordService passwordService,
        GoogleAuthService googleAuthService,
        SessionAuthService sessionAuth
    ) {
        this.userRepo = userRepo;
        this.sessionRepo = sessionRepo;
        this.passwordService = passwordService;
        this.googleAuthService = googleAuthService;
        this.sessionAuth = sessionAuth;
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        CampusUser user = userRepo.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Invalid email or password."));

        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "This account uses Google Sign-In. Please click Sign in with Google.");
        }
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

    @PostMapping("/auth/google")
    public AuthResponse googleLogin(@Valid @RequestBody GoogleLoginRequest req) {
        GoogleAuthService.GoogleUserInfo info = googleAuthService.verifyIdToken(req.idToken());
        CampusUser user = userRepo.findFirstByGoogleSub(info.sub())
            .or(() -> userRepo.findByEmailIgnoreCase(info.email()))
            .orElse(null);

        if (user == null) {
            boolean isAdmin = googleAuthService.isPreconfiguredAdmin(info.email());
            if ("admin".equals(req.roleChoice()) && !isAdmin) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "New Google accounts must sign in as Student / User first; an Admin can promote you under Users & Roles.");
            }
            user = new CampusUser();
            user.setId("usr-" + UUID.randomUUID().toString().substring(0, 8));
            user.setName(info.name());
            user.setEmail(info.email());
            user.setGoogleSub(info.sub());
            user.setAuthProvider("google");
            user.setStudentId("VITAP-G-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase());
            user.setDepartment("VIT AP Student");
            user.setRole(isAdmin ? "admin" : "user");
            user.setActive(true);
            user.setPasswordHash(null);
            user.setCreatedAt(Instant.now());
            userRepo.save(user);
        } else {
            if (!user.isActive()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "This account has been suspended by an administrator.");
            }
            boolean dirty = false;
            if (user.getGoogleSub() == null || !user.getGoogleSub().equals(info.sub())) {
                user.setGoogleSub(info.sub());
                dirty = true;
            }
            if (!"google".equals(user.getAuthProvider()) && user.getPasswordHash() == null) {
                user.setAuthProvider("google");
                dirty = true;
            }
            if (googleAuthService.isPreconfiguredAdmin(info.email()) && !"admin".equals(user.getRole())) {
                user.setRole("admin");
                dirty = true;
            }
            if (dirty) {
                userRepo.save(user);
            }
            if (req.roleChoice() != null && !req.roleChoice().isBlank() && !user.getRole().equals(req.roleChoice())) {
                String label = "admin".equals(user.getRole()) ? "Campus Admin" : "Student / User";
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Role mismatch: this account is registered as " + label + ".");
            }
        }

        return createSession(user);
    }

    @PutMapping("/auth/profile")
    public UserDto updateOwnProfile(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @Valid @RequestBody UpdateProfileRequest req
    ) {
        CampusUser user = sessionAuth.requireUser(sessionId);
        user.setName(req.name().trim());
        user.setStudentId(req.studentId().trim());
        user.setDepartment(req.department().trim());
        return UserDto.from(userRepo.save(user));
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
        created.setAuthProvider("local");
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
    public List<SessionDto> listSessions(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId
    ) {
        sessionAuth.requireAdmin(sessionId);
        return sessionRepo.findAllByOrderByLoginAtDesc().stream().map(SessionDto::from).toList();
    }

    @DeleteMapping("/sessions/{targetSessionId}")
    public Map<String, Boolean> kickSession(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String targetSessionId
    ) {
        sessionAuth.requireAdmin(sessionId);
        if (sessionRepo.existsById(targetSessionId)) {
            sessionRepo.deleteById(targetSessionId);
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
