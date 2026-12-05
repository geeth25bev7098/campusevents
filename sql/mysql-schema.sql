-- ============================================================================
-- VIT AP Campus Events Portal — MySQL 8.0 Schema
-- Database: vitap_campusevents
-- ============================================================================

CREATE DATABASE IF NOT EXISTS vitap_campusevents
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vitap_campusevents;

CREATE TABLE IF NOT EXISTS campus_users (
    id            VARCHAR(64)  NOT NULL PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NULL,
    auth_provider VARCHAR(20)  NOT NULL DEFAULT 'local',
    google_sub    VARCHAR(128) NULL,
    student_id    VARCHAR(64)  NOT NULL,
    department    VARCHAR(160) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    active        TINYINT(1)   NOT NULL DEFAULT 1,
    created_at    DATETIME(6)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS campus_events (
    id          VARCHAR(64)   NOT NULL PRIMARY KEY,
    title       VARCHAR(200)  NOT NULL,
    category    VARCHAR(80)   NOT NULL,
    event_date  DATE          NOT NULL,
    start_time  VARCHAR(16)   NOT NULL,
    end_time    VARCHAR(16)   NOT NULL,
    venue       VARCHAR(200)  NOT NULL,
    organizer   VARCHAR(160)  NOT NULL,
    capacity    INT           NOT NULL,
    status      VARCHAR(24)   NOT NULL,
    featured    TINYINT(1)    NOT NULL DEFAULT 0,
    pass_prefix VARCHAR(20)   NOT NULL DEFAULT 'VITAP',
    description VARCHAR(2000) NOT NULL,
    highlights  VARCHAR(1000) NULL,
    created_at  DATETIME(6)   NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_registrations (
    id            VARCHAR(64) NOT NULL PRIMARY KEY,
    event_id      VARCHAR(64) NOT NULL,
    user_id       VARCHAR(64) NOT NULL,
    pass_code     VARCHAR(40) NOT NULL UNIQUE,
    registered_at DATETIME(6) NOT NULL,
    checked_in    TINYINT(1)  NOT NULL DEFAULT 0,
    CONSTRAINT UQ_event_user UNIQUE (event_id, user_id),
    CONSTRAINT FK_reg_event FOREIGN KEY (event_id) REFERENCES campus_events(id) ON DELETE CASCADE,
    CONSTRAINT FK_reg_user  FOREIGN KEY (user_id)  REFERENCES campus_users(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS portal_settings (
    id               INT          NOT NULL PRIMARY KEY,
    page_name        VARCHAR(120) NOT NULL,
    institution_name VARCHAR(120) NOT NULL,
    custom_domain    VARCHAR(160) NOT NULL,
    tagline          VARCHAR(240) NOT NULL,
    announcement     VARCHAR(500) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_sessions (
    session_id   VARCHAR(64) NOT NULL PRIMARY KEY,
    user_id      VARCHAR(64) NOT NULL,
    login_at     DATETIME(6) NOT NULL,
    last_seen_at DATETIME(6) NOT NULL,
    CONSTRAINT FK_session_user FOREIGN KEY (user_id) REFERENCES campus_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
