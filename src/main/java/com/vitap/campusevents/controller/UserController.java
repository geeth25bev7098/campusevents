package com.vitap.campusevents.controller;

import com.vitap.campusevents.dto.ApiDtos.CreateUserRequest;
import com.vitap.campusevents.dto.ApiDtos.UserDto;
import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.repository.CampusUserRepository;
import com.vitap.campusevents.repository.EventRegistrationRepository;
import com.vitap.campusevents.repository.UserSessionRepository;
import com.vitap.campusevents.service.PasswordService;
import com.vitap.campusevents.service.SessionAuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final CampusUserRepository userRepo;
    private final EventRegistrationRepository regRepo;
    private final UserSessionRepository sessionRepo;
    private final PasswordService passwordService;
    private final SessionAuthService sessionAuth;

    public UserController(
        CampusUserRepository userRepo,
        EventRegistrationRepository regRepo,
        UserSessionRepository sessionRepo,
        PasswordService passwordService,
        SessionAuthService sessionAuth
    ) {
        this.userRepo = userRepo;
        this.regRepo = regRepo;
        this.sessionRepo = sessionRepo;
        this.passwordService = passwordService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping
    public List<UserDto> listUsers(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId
    ) {
        sessionAuth.requireAdmin(sessionId);
        return userRepo.findAll().stream().map(UserDto::from).toList();
    }

    @PostMapping
    public UserDto createUser(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @Valid @RequestBody CreateUserRequest req
    ) {
        sessionAuth.requireAdmin(sessionId);
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with that email already exists.");
        }

        CampusUser user = new CampusUser();
        user.setId("usr-" + UUID.randomUUID().toString().substring(0, 8));
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setStudentId(req.studentId().trim());
        user.setDepartment(req.department().trim());
        user.setRole("admin".equalsIgnoreCase(req.role()) ? "admin" : "user");
        user.setActive(true);
        user.setAuthProvider("local");
        user.setPasswordHash(passwordService.hash(req.password()));
        user.setCreatedAt(Instant.now());

        return UserDto.from(userRepo.save(user));
    }

    @PatchMapping("/{id}/role")
    public UserDto toggleRole(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusUser user = userRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if ("admin".equals(user.getRole())) {
            if (userRepo.countByRoleAndActiveTrue("admin") <= 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "At least one active administrator is required.");
            }
            user.setRole("user");
        } else {
            user.setRole("admin");
        }
        return UserDto.from(userRepo.save(user));
    }

    @PatchMapping("/{id}/active")
    @Transactional
    public UserDto toggleActive(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusUser user = userRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if (user.isActive() && "admin".equals(user.getRole())
                && userRepo.countByRoleAndActiveTrue("admin") <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "At least one active administrator is required.");
        }

        user.setActive(!user.isActive());
        CampusUser saved = userRepo.save(user);
        if (!saved.isActive()) {
            sessionRepo.deleteByUser_Id(saved.getId());
        }
        return UserDto.from(saved);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public Map<String, Boolean> deleteUser(
        @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
        @PathVariable String id
    ) {
        sessionAuth.requireAdmin(sessionId);
        CampusUser user = userRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if ("admin".equals(user.getRole()) && user.isActive()
                && userRepo.countByRoleAndActiveTrue("admin") <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "At least one active administrator is required.");
        }

        sessionRepo.deleteByUser_Id(id);
        regRepo.deleteByUser_Id(id);
        userRepo.deleteById(id);
        return Map.of("ok", true);
    }
}
