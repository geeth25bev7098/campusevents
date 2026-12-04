-- ============================================================================
-- VIT AP Campus Events Portal — Microsoft SQL Server Schema
-- Database: vitap_campusevents
-- ============================================================================

IF DB_ID(N'vitap_campusevents') IS NULL
BEGIN
    CREATE DATABASE vitap_campusevents;
END;
GO

USE vitap_campusevents;
GO

IF OBJECT_ID(N'dbo.user_sessions', N'U') IS NULL
CREATE TABLE dbo.user_sessions (
    session_id   NVARCHAR(64)  NOT NULL PRIMARY KEY,
    user_id      NVARCHAR(64)  NOT NULL,
    login_at     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    last_seen_at DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID(N'dbo.campus_users', N'U') IS NULL
CREATE TABLE dbo.campus_users (
    id            NVARCHAR(64)  NOT NULL PRIMARY KEY,
    name          NVARCHAR(120) NOT NULL,
    email         NVARCHAR(160) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    student_id    NVARCHAR(64)  NOT NULL,
    department    NVARCHAR(160) NOT NULL,
    role          NVARCHAR(20)  NOT NULL CHECK (role IN ('admin', 'user')),
    active        BIT           NOT NULL DEFAULT 1,
    created_at    DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID(N'dbo.campus_events', N'U') IS NULL
CREATE TABLE dbo.campus_events (
    id          NVARCHAR(64)   NOT NULL PRIMARY KEY,
    title       NVARCHAR(200)  NOT NULL,
    category    NVARCHAR(80)   NOT NULL,
    event_date  DATE           NOT NULL,
    start_time  NVARCHAR(16)   NOT NULL,
    end_time    NVARCHAR(16)   NOT NULL,
    venue       NVARCHAR(200)  NOT NULL,
    organizer   NVARCHAR(160)  NOT NULL,
    capacity    INT            NOT NULL CHECK (capacity >= 1),
    status      NVARCHAR(24)   NOT NULL CHECK (status IN ('Open', 'Closed', 'Cancelled')),
    featured    BIT            NOT NULL DEFAULT 0,
    pass_prefix NVARCHAR(20)   NOT NULL DEFAULT 'VITAP',
    description NVARCHAR(2000) NOT NULL,
    highlights  NVARCHAR(1000) NULL,
    created_at  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID(N'dbo.event_registrations', N'U') IS NULL
CREATE TABLE dbo.event_registrations (
    id            NVARCHAR(64) NOT NULL PRIMARY KEY,
    event_id      NVARCHAR(64) NOT NULL,
    user_id       NVARCHAR(64) NOT NULL,
    pass_code     NVARCHAR(40) NOT NULL UNIQUE,
    registered_at DATETIME2    NOT NULL DEFAULT SYSUTCDATETIME(),
    checked_in    BIT          NOT NULL DEFAULT 0,
    CONSTRAINT UQ_event_user UNIQUE (event_id, user_id),
    CONSTRAINT FK_reg_event FOREIGN KEY (event_id) REFERENCES dbo.campus_events(id) ON DELETE CASCADE,
    CONSTRAINT FK_reg_user  FOREIGN KEY (user_id)  REFERENCES dbo.campus_users(id)  ON DELETE CASCADE
);
GO

IF OBJECT_ID(N'dbo.portal_settings', N'U') IS NULL
CREATE TABLE dbo.portal_settings (
    id               INT           NOT NULL PRIMARY KEY,
    page_name        NVARCHAR(120) NOT NULL,
    institution_name NVARCHAR(120) NOT NULL,
    custom_domain    NVARCHAR(160) NOT NULL,
    tagline          NVARCHAR(240) NOT NULL,
    announcement     NVARCHAR(500) NULL
);
GO

ALTER TABLE dbo.user_sessions
    ADD CONSTRAINT FK_session_user FOREIGN KEY (user_id) REFERENCES dbo.campus_users(id) ON DELETE CASCADE;
GO
