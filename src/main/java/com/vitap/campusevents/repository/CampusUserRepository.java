package com.vitap.campusevents.repository;

import com.vitap.campusevents.model.CampusUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CampusUserRepository extends JpaRepository<CampusUser, String> {
    Optional<CampusUser> findByEmailIgnoreCase(String email);
    Optional<CampusUser> findFirstByGoogleSub(String googleSub);
    boolean existsByEmailIgnoreCase(String email);
    long countByRoleAndActiveTrue(String role);
}
