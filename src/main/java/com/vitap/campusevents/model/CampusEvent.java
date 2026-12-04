package com.vitap.campusevents.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "campus_events")
public class CampusEvent {

    @Id
    @Column(length = 64, nullable = false)
    private String id;

    @Column(length = 200, nullable = false)
    private String title;

    @Column(length = 80, nullable = false)
    private String category;

    @Column(name = "event_date", nullable = false)
    private LocalDate eventDate;

    @Column(name = "start_time", length = 16, nullable = false)
    private String startTime;

    @Column(name = "end_time", length = 16, nullable = false)
    private String endTime;

    @Column(length = 200, nullable = false)
    private String venue;

    @Column(length = 160, nullable = false)
    private String organizer;

    @Column(nullable = false)
    private int capacity;

    @Column(length = 24, nullable = false)
    private String status; // "Open" | "Closed" | "Cancelled"

    @Column(nullable = false)
    private boolean featured;

    @Column(name = "pass_prefix", length = 20, nullable = false)
    private String passPrefix = "VITAP";

    @Column(length = 2000, nullable = false)
    private String description;

    @Column(length = 1000)
    private String highlights;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }

    public String getOrganizer() { return organizer; }
    public void setOrganizer(String organizer) { this.organizer = organizer; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public String getPassPrefix() { return passPrefix; }
    public void setPassPrefix(String passPrefix) { this.passPrefix = passPrefix; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getHighlights() { return highlights; }
    public void setHighlights(String highlights) { this.highlights = highlights; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
