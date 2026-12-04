package com.vitap.campusevents.repository;

import com.vitap.campusevents.model.CampusEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CampusEventRepository extends JpaRepository<CampusEvent, String> {
    List<CampusEvent> findAllByOrderByEventDateAscCreatedAtDesc();
}
