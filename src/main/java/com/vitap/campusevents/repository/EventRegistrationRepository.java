package com.vitap.campusevents.repository;

import com.vitap.campusevents.model.EventRegistration;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, String> {

    @EntityGraph(attributePaths = {"event", "user"})
    List<EventRegistration> findAllByOrderByRegisteredAtDesc();

    @EntityGraph(attributePaths = {"event", "user"})
    List<EventRegistration> findByEvent_IdOrderByRegisteredAtDesc(String eventId);

    Optional<EventRegistration> findByEvent_IdAndUser_Id(String eventId, String userId);

    @EntityGraph(attributePaths = {"event", "user"})
    Optional<EventRegistration> findByEvent_IdAndPassCodeIgnoreCase(String eventId, String passCode);

    @EntityGraph(attributePaths = {"event", "user"})
    Optional<EventRegistration> findByPassCodeIgnoreCase(String passCode);

    long countByEvent_Id(String eventId);

    boolean existsByPassCode(String passCode);

    void deleteByEvent_Id(String eventId);

    void deleteByUser_Id(String userId);
}
