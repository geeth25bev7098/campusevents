package com.vitap.campusevents.repository;

import com.vitap.campusevents.model.UserSession;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UserSessionRepository extends JpaRepository<UserSession, String> {

    @EntityGraph(attributePaths = {"user"})
    List<UserSession> findAllByOrderByLoginAtDesc();

    @EntityGraph(attributePaths = {"user"})
    Optional<UserSession> findBySessionId(String sessionId);

    @Modifying
    @Transactional
    void deleteByUser_Id(String userId);

    @Modifying
    @Transactional
    void deleteByLastSeenAtBefore(Instant cutoff);
}
