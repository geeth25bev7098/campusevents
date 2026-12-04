# VIT AP — Campus Events Portal (Spring Boot + MySQL)

Full-stack campus event management web application styled in **Navy (`#14213D`)** and **Cream (`#F4EDE0`)**, powered by a **Java Spring Boot** REST backend, **Spring Data JPA**, and **MySQL 8.0** (with an optional SQL Server schema in `sql/schema.sql`).

## Architecture

- **Backend**: Java 21 / Spring Boot 4.1.1 (`src/main/java/com/vitap/campusevents/`)
  - Entities: `CampusUser`, `CampusEvent`, `EventRegistration`, `PortalSettings`, `UserSession`
  - REST APIs: `/api/bootstrap`, `/api/overview`, `/api/auth/*`, `/api/events/*`, `/api/registrations/*`, `/api/users/*`, `/api/settings`
- **Database**: MySQL 8.0 (`vitap_campusevents`) via `mysql-connector-j` (configured in `src/main/resources/application.properties` using `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` environment variables; schema scripts in `sql/mysql-schema.sql` and `sql/schema.sql`)
- **Frontend**: `src/main/resources/static/` (`index.html`, `styles.css`, `app.js`, `favicon.svg`, `CNAME`)

## Running Locally

Set your database credentials via environment variables and launch via [start-server.ps1](start-server.ps1):

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
.\start-server.ps1
```

Then open `http://localhost:8080/`.

### Demo Credentials
- **Admin**: `admin@vitap.ac.in` / `admin123`
- **Student**: `alex.chen@vitap.ac.in` / `student123`
