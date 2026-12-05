package com.vitap.campusevents.service;

import com.vitap.campusevents.model.CampusUser;
import com.vitap.campusevents.model.UserSession;
import com.vitap.campusevents.repository.UserSessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
public class SessionAuthService {

    private final UserSessionRepository sessionRepo;

    public SessionAuthService(UserSessionRepository sessionRepo) {
        this.sessionRepo = sessionRepo;
    }

    public CampusUser requireUser(String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in first.");
        }
        UserSession session = sessionRepo.findBySessionId(sessionId.trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired or invalid."));

        CampusUser user = session.getUser();
        if (!user.isActive()) {
            sessionRepo.deleteById(session.getSessionId());
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account has been suspended.");
        }

        session.setLastSeenAt(Instant.now());
        sessionRepo.save(session);
        return user;
    }

    public CampusUser requireAdmin(String sessionId) {
        CampusUser user = requireUser(sessionId);
        if (!"admin".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access required.");
        }
        return user;
    }
}
