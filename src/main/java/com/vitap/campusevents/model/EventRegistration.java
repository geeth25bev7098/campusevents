package com.vitap.campusevents.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

@Entity
@Table(
    name = "event_registrations",
    uniqueConstraints = @UniqueConstraint(name = "UQ_event_user", columnNames = {"event_id", "user_id"})
)
public class EventRegistration {

    @Id
    @Column(length = 64, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private CampusEvent event;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private CampusUser user;

    @Column(name = "pass_code", length = 40, nullable = false, unique = true)
    private String passCode;

    @Column(name = "registered_at", nullable = false)
    private Instant registeredAt = Instant.now();

    @Column(name = "checked_in", nullable = false)
    private boolean checkedIn = false;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public CampusEvent getEvent() { return event; }
    public void setEvent(CampusEvent event) { this.event = event; }

    public CampusUser getUser() { return user; }
    public void setUser(CampusUser user) { this.user = user; }

    public String getPassCode() { return passCode; }
    public void setPassCode(String passCode) { this.passCode = passCode; }

    public Instant getRegisteredAt() { return registeredAt; }
    public void setRegisteredAt(Instant registeredAt) { this.registeredAt = registeredAt; }

    public boolean isCheckedIn() { return checkedIn; }
    public void setCheckedIn(boolean checkedIn) { this.checkedIn = checkedIn; }
}
