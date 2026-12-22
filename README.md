# LifeStack — Personal Productivity & Developer Workspace

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 3.4.5](https://img.shields.io/badge/Spring%20Boot-3.4.5-6DB33F?logo=springboot&logoColor=white)
![Angular 19](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)
![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![PostgreSQL Neon Flyway](https://img.shields.io/badge/PostgreSQL-Neon%20%2B%20Flyway-4169E1?logo=postgresql&logoColor=white)
<br/>
![Spring Security OAuth2](https://img.shields.io/badge/Spring%20Security-OAuth2%20%26%20RBAC-6DB33F?logo=springsecurity&logoColor=white)
![Apache ECharts](https://img.shields.io/badge/Apache%20ECharts-Weekly%20Analytics-AA344D?logo=apacheecharts&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Dark%20%26%20Light%20UI-06B6D4?logo=tailwindcss&logoColor=white)
![Docker Multi-Stage](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)

**LifeStack** is a multi-user, cloud-deployed personal productivity and developer career workspace built with clean modular separation across its **Execution Engine**, **Analytics & Gamification Pipeline**, **Security Layer**, and **Cloud-to-Local Sync Service**.

Users can sign up via email/password or Google OAuth2/OIDC, manage daily and recurring tasks, track weighted goals, organize technical learning roadmaps, store syntax-highlighted code snippets in a hierarchical vault, log daily job applications, earn Weekly Golden and Monthly Platinum badges, and monitor workspace activity through an owner-only admin console backed by Neon PostgreSQL and automated local JDBC replication.

---

## Table of Contents

- [Key Features](#key-features)
- [Services & Tech Stack](#services--tech-stack)
- [UI/UX & Design System](#uiux--design-system)
- [HLD Architecture (High-Level Design)](#hld-architecture-high-level-design)
- [LLD Architecture (Low-Level Design)](#lld-architecture-low-level-design)
- [Security, Gamification & Backup Integrations](#security-gamification--backup-integrations)
- [Complete API Routes](#complete-api-routes)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Deployment & Backups](#deployment--backups)

---

## Key Features

- **Unified Command Dashboard**
  - Real-time KPI summary across daily execution, weighted goals, overall learning completion percentage, and recent code files.
  - **Monthly Streak Calendar** displaying color-coded dots under every date (`red` = no completions, `yellow` = partial completion, `green` = all tasks completed) with live and max streak counters.
  - Interactive weekly completion charts powered by tree-shaken **Apache ECharts**.
- **Daily & Recurring Tasks**
  - Tabbed workflow (**Previous**, **Today**, **Upcoming**) with inline **Previous / Next** day navigation controls.
  - **Daily Recurring** tasks that automatically appear every day, priorities (`LOW`, `MEDIUM`, `HIGH`), Markdown notes, checklist completion toggles, and rescheduling.
  - Celebration popups triggered upon 100% completion for any selected date.
- **Gamified Streaks & Earned Badges**
  - Header streak indicator + dynamic weekly milestone banner showing remaining tasks to unlock.
  - **Weekly Golden Badge** earned on completing weekly planned tasks and **Monthly Platinum Badge** awarded at month-end completion, showcased in the **Earned Badges** view.
- **Job Applications Tracker**
  - Quick-launch top bar linking directly to **LinkedIn**, **Indeed**, **Naukri**, **Wellfound**, **Unstop**, and **Built In**.
  - Daily logging (`Company Name`, `Applied On` platform including **Gmail** and **Company Career**, and `Applied Date`) with date-wise filtering and day navigation.
- **Goals & Weighted Milestones**
  - Long-term goals (`ACTIVE`, `COMPLETED`, `ARCHIVED`) paired with weighted milestones where completion computes dynamically as `(Completed milestone weights / Total milestone weights) × 100`.
- **Technology Learning Tracker**
  - Track core technologies with overall percentage progress, bulk line-by-line topic paste import, inline topic editing, and status filters (**All**, **Remaining**, **Completed**).
- **Hierarchical Code Library (Code Vault)**
  - Nested folder structure with **single and multi-file upload**, a custom **iOS-style read-only syntax viewer** (dark & light), copy/download actions, and optional GitHub URL references (up to `500 KB` per file).
- **Weekly Progress Report**
  - Dynamically aggregated weekly execution report combining tasks, goals, learning momentum, and interactive bar charts.
- **Multi-User Auth & Owner Mini Admin Console**
  - Open registration/sign-in via BCrypt password hashing (`12` rounds) or **Google OAuth2 / OIDC**.
  - Role-Based Access Control (`USER`, `OWNER`) providing the owner an exclusive **Mini Admin** dashboard panel displaying user login counts, per-user workspace metrics, and `user_activity_logs`.
- **Automated Cloud-to-Local Backup Sync**
  - Debounced and scheduled JDBC mirror (`BackupSyncService`) continuously replicates all tables from Neon Cloud PostgreSQL to a local PostgreSQL backup database when configured.

---

## Services & Tech Stack

| Layer | Technology | Role in LifeStack |
|---|---|---|
| **Core Backend** | Java 21, Spring Boot 3.4.5, Spring Web, Validation | Modular REST API architecture (`ApiResponse<T>` envelope) |
| **Security & Auth** | Spring Security, OAuth2/OIDC Client, HMAC-SHA256, BCrypt | Dual HttpOnly Session + Bearer token auth, CSRF, Google login, RBAC (`OWNER` / `USER`) |
| **Persistence** | Spring Data JPA, Hibernate 6.6, PostgreSQL (Neon), HikariCP | Cloud PostgreSQL primary store with SSL connection pooling |
| **Schema & Sync** | Flyway (`V1`–`V6`), Spring Scheduling + JDBC | Deterministic SQL migrations and automated cloud-to-local backup replication |
| **Frontend SPA** | Angular 19 (Standalone + Signals), TypeScript 5.7, RxJS 7.8 | Lazy-loaded routes, optimistic state updates, and `TabCacheStore` navigation |
| **UI & Charts** | Tailwind CSS 3.4, Apache ECharts 6, Lucide Angular, Marked + DOMPurify | Adaptive Dark/Light UI, tree-shaken bar charts, sanitized Markdown |
| **Container & Cloud** | Docker (Multi-stage JRE 21 Alpine), Render, Vercel, Neon | Extracted JAR startup optimization, CDN SPA hosting, managed Postgres |

---

## UI/UX & Design System

- **Dual Adaptive Theme Engine**: Low-glare **Dark Mode** (`#03080d` matte canvas with muted `#3d7d8f` accents) and crisp **Light Mode** (`#f3f6f8` / `#ffffff`) stored in `localStorage` and initialized pre-paint in `index.html`.
- **Zero-Cron Render Cold-Start Handling**:
  - Opening `/` silently triggers `HealthService.preWarm()` (`GET /api/v1/health`) so sleeping Render free-tier containers begin booting in the background.
  - Clicking **Get Started** or **Sign In** (or refreshing protected routes) while Render is waking opens a minimal **"Wait..! Server is getting up"** overlay that polls `/api/v1/health` and automatically routes to `/login` (or `/dashboard` if authenticated) as soon as `UP`.
- **Zero-Reload Interactive Experience**: `TabCacheStore` caches per-user views across route switches while checkbox toggles and edits update Angular signals optimistically.

---

## HLD Architecture (High-Level Design)

```mermaid
flowchart LR
    User["User Browser"] -->|HTTPS| Vercel["Vercel CDN — Angular 19 SPA"]
    Vercel -->|REST API + Bearer / Session Cookie| Render["Render Container — Docker + Spring Boot 3.4 API"]
    User -->|OAuth2 / OIDC Redirect| Google["Google Identity Provider"]
    Google -->|Authorization Code Callback| Render
    Render -->|JDBC SSL + HikariCP + Flyway| Neon[("Neon Cloud PostgreSQL — Primary DB")]
    Render -.->|Scheduled & Debounced JDBC Mirror| LocalDB[("Local PostgreSQL — Backup DB")]
```

### Architectural Highlights
- **Stateless + Stateful Hybrid Auth**: Combines server `HttpSession` (`SameSite=None; Secure; HttpOnly`) with signed 30-minute HMAC-SHA256 Bearer tokens in `localStorage`, preserving sessions across cross-origin Vercel ↔ Render requests and browser restarts.
- **512 MB Cold-Start Optimization**:
  - **Frontend**: Unused `monaco-editor` assets removed (`~17 MB` saved) and Apache ECharts tree-shaken (`1.13 MB` → `515 kB`).
  - **Backend**: Docker builds extract fat JAR layers via Spring Boot `jarmode=tools`, boot with `-XX:TieredStopAtLevel=1`, disable JMX, enable `spring.main.lazy-initialization=true` in `prod`, and skip Hibernate JDBC metadata introspection on startup.

---

## LLD Architecture (Low-Level Design)

### 1. Request Security & Authentication Flow

```mermaid
sequenceDiagram
    participant C as Angular Client
    participant F as BearerTokenAuthenticationFilter
    participant S as Spring Security Chain
    participant Ctrl as REST Controller
    participant DB as Neon PostgreSQL

    C->>F: Request + Authorization Bearer Token (or Cookie)
    F->>F: Verify HMAC-SHA256 signature & expiration
    alt Valid Bearer Token
        F->>S: Populate SecurityContext (LifeStackPrincipal) & bypass CSRF
    else Cookie Session
        S->>S: Validate HttpSession + X-CSRF-TOKEN on mutations
    end
    S->>S: Enforce Access (permitAll / authenticated / hasRole OWNER)
    S->>Ctrl: Dispatch to Controller
    Ctrl->>DB: Query/Mutate scoped by principal.getId()
    DB-->>Ctrl: User-owned records
    Ctrl-->>C: Uniform ApiResponse JSON
```

### 2. Backend Package Architecture

| Package | Responsibility |
|---|---|
| `com.lifestack.auth` | Registration, login, logout, Google OIDC provisioning (`LifeStackOidcUserService`), `TokenService`, `BearerTokenAuthenticationFilter`, `AdminBootstrapRunner` |
| `com.lifestack.admin` | Owner-only user login metrics, workspace object counts, and audit activity logs (`AdminController`, `AdminService`) |
| `com.lifestack.task` | Daily and recurring task CRUD, status toggles, rescheduling, date-range queries |
| `com.lifestack.badge` | Weekly Golden & Monthly Platinum badge qualification and award history |
| `com.lifestack.job` | Daily job application logging and portal/date filters |
| `com.lifestack.goal` | Long-term goals and weighted milestone recalculation |
| `com.lifestack.learning` | Technologies, topics checklists, and percentage progress calculation |
| `com.lifestack.codevault` | Self-referencing folder hierarchy, code file storage (`500 KB` max), and search |
| `com.lifestack.dashboard` | Aggregated KPI summary, streak calendar metrics, and weekly chart series |
| `com.lifestack.report` | Dynamic weekly execution reports |
| `com.lifestack.sync` | Scheduled and debounced JDBC replication (`BackupSyncService`, `BackupController`) |
| `com.lifestack.config` | Security filter chain, single-origin CORS, OAuth2 client setup, typed config properties |
| `com.lifestack.common` | `ApiResponse<T>`, `ApiError`, `BaseEntity`, `HealthController`, global exception handler |

### 3. Database Schema (Entity-Relationship Model)

```mermaid
erDiagram
    users ||--o{ tasks : owns
    users ||--o{ goals : owns
    users ||--o{ technologies : owns
    users ||--o{ code_files : owns
    users ||--o{ earned_badges : earns
    users ||--o{ job_applications : tracks
    users ||--o{ user_activity_logs : generates
    goals ||--o{ milestones : contains
    technologies ||--o{ technology_topics : contains
    code_files ||--o{ code_files : parent_folder
```

**Flyway Schema Migrations (`backend/src/main/resources/db/migration/`)**:
- `V1__init_schema.sql` — Core tables (`users`, `tasks`, `goals`, `milestones`, `technologies`, `technology_topics`, `code_files`).
- `V2__add_user_display_name.sql` — Adds `display_name` column to `users`.
- `V3__add_daily_recurring_tasks.sql` — Adds daily recurring scheduling support on `tasks`.
- `V4__add_earned_badges.sql` — Creates `earned_badges` table.
- `V5__add_job_applications.sql` — Creates `job_applications` table.
- `V6__add_multi_user_and_activity_logs.sql` — Enables multi-user RBAC ownership and creates `user_activity_logs`.

### 4. Frontend Modular Architecture (`frontend/src/app/`)

- **`core/`**: `AuthService`, `AuthStateService`, `AuthTokenStore`, `CsrfTokenStore`, `authGuard`, `credentialsInterceptor`, `HealthService`, `ServerWakeupService`, `PortalLoaderService`, `TabCacheStore`, `ThemeService`, and typed API services.
- **`layout/`**: `AppShellComponent`, collapsible `SidebarComponent`, and `HeaderComponent`.
- **`shared/`**: `ServerWakeupComponent`, `PortalLoaderComponent`, `CodeWindowComponent`, `EchartComponent`, `StreakCalendarComponent`, `BadgeEmblemComponent`, `CelebrationModalComponent`, `ProgressBarComponent`, and `MarkdownPipe`.
- **`features/`**: Lazy-loaded standalone feature views (`landing`, `auth`, `dashboard`, `tasks`, `job-applications`, `goals`, `learning`, `code-library`, `badges`, `reports`, `settings`).

---

## Security, Gamification & Backup Integrations

- **Dual Auth & CSRF Protection**: Requests bearing a valid `Authorization: Bearer <token>` bypass CSRF seamlessly for SPA calls, while cookie-only requests enforce `HttpSessionCsrfTokenRepository` (`X-CSRF-TOKEN`).
- **Automated Streak & Badge Calculation**: Completing tasks dynamically updates daily dot states (`RED`/`YELLOW`/`GREEN`), active/max day streaks, and triggers Weekly Golden / Monthly Platinum unlocks once period completion thresholds are met.
- **Neon-to-Local Backup Mirror**: Every write operation can trigger a debounced `BackupSyncService` sync alongside periodic polling (`app.backup.interval-ms`), ensuring local PostgreSQL stays synchronized as a hot backup without impacting production Neon latency.

---

## Complete API Routes

All routes return a standard `ApiResponse<T>` envelope (`{ success, message, data }`).

### Health & Actuator (`Public`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Lightweight health probe used by the landing pre-warm & wake-up screen |
| `GET` | `/actuator/health` | Public | Spring Boot Actuator readiness endpoint |
| `GET` | `/actuator/info` | Public | Application metadata endpoint |

### Authentication & OAuth2

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/auth/providers` | Public | Returns `{ googleEnabled }` availability flag |
| `GET` | `/api/v1/auth/csrf` | Public | Issues or returns active CSRF token |
| `POST` | `/api/v1/auth/register` | Public | Creates a new user account and issues session + Bearer token |
| `POST` | `/api/v1/auth/login` | Public | Authenticates email/password credentials and issues session + Bearer token |
| `POST` | `/api/v1/auth/logout` | Authenticated | Invalidates session and clears security context |
| `GET` | `/api/v1/auth/me` | Authenticated | Fetches authenticated user details (`id`, `email`, `displayName`, `role`) |
| `GET` | `/oauth2/authorization/google` | Public | Initiates Google OAuth2 / OIDC login flow |

### Dashboard & Reports (`Authenticated`)

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/v1/dashboard/overview` | `date` (`YYYY-MM-DD`, optional) | Full dashboard payload: KPIs, streak calendar, goals, learning, code files, weekly chart |
| `GET` | `/api/v1/dashboard/today` | `date` (`YYYY-MM-DD`, optional) | Today's task summary snapshot |
| `GET` | `/api/v1/dashboard/weekly` | `date` (`YYYY-MM-DD`, optional) | Weekly summary metrics for dashboard chart |
| `GET` | `/api/v1/reports/weekly` | `weekStart` (`YYYY-MM-DD`, optional) | Aggregated Weekly Progress Report |

### Daily & Recurring Tasks (`Authenticated`)

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/v1/tasks` | `date`, `startDate`, `endDate`, `status`, `priority` | List filtered tasks (includes active daily recurring tasks) |
| `GET` | `/api/v1/tasks/today` | `date` (`YYYY-MM-DD`, optional) | Retrieve tasks scheduled for the given day |
| `GET` | `/api/v1/tasks/{id}` | — | Retrieve a single task by UUID |
| `POST` | `/api/v1/tasks` | — | Create a scheduled or daily recurring task |
| `PUT` | `/api/v1/tasks/{id}` | — | Update task title, Markdown notes, priority, date, or recurring flag |
| `PATCH` | `/api/v1/tasks/{id}/status` | — | Update status (`PENDING`, `COMPLETED`, `CANCELLED`) & evaluate badge progress |
| `PATCH` | `/api/v1/tasks/{id}/reschedule` | — | Reschedule task to another date |
| `DELETE` | `/api/v1/tasks/{id}` | — | Delete a task |

### Job Applications (`Authenticated`)

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/v1/job-applications` | `date`, `startDate`, `endDate`, `platform`, `clientDate` | List job applications with date and portal platform filters |
| `POST` | `/api/v1/job-applications` | — | Create a job application record |
| `PUT` | `/api/v1/job-applications/{id}` | — | Update an existing job application |
| `DELETE` | `/api/v1/job-applications/{id}` | — | Delete a job application |

### Goals & Weighted Milestones (`Authenticated`)

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/v1/goals` | `status` (optional) | List user goals with calculated weighted completion percentages |
| `GET` | `/api/v1/goals/{id}` | — | Fetch goal details and ordered milestones |
| `POST` | `/api/v1/goals` | — | Create a new goal |
| `PUT` | `/api/v1/goals/{id}` | — | Update goal title, description, or status |
| `DELETE` | `/api/v1/goals/{id}` | — | Delete a goal and cascade milestones |
| `POST` | `/api/v1/goals/{id}/milestones` | — | Add a weighted milestone to a goal |
| `PATCH` | `/api/v1/milestones/{id}` | — | Update milestone completion/weight/title and recalculate goal progress |
| `DELETE` | `/api/v1/milestones/{id}` | — | Delete a milestone |

### Technology Learning Tracker (`Authenticated`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/technologies` | List all technologies with topic completion totals & percentage |
| `GET` | `/api/v1/technologies/{id}` | Get technology details and topic checklist |
| `POST` | `/api/v1/technologies` | Add a technology |
| `PUT` | `/api/v1/technologies/{id}` | Update technology metadata |
| `DELETE` | `/api/v1/technologies/{id}` | Delete a technology and its topics |
| `POST` | `/api/v1/technologies/{id}/topics` | Add one or more checklist topics under a technology |
| `PATCH` | `/api/v1/topics/{id}` | Toggle topic completion or rename topic |
| `DELETE` | `/api/v1/topics/{id}` | Delete a checklist topic |

### Code Vault (`Authenticated`)

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/v1/code/files` | `parentId`, `search` | Browse nested folders/files or filter by search term |
| `GET` | `/api/v1/code/files/{id}` | — | Retrieve file contents, language, and GitHub link |
| `POST` | `/api/v1/code/folders` | — | Create a folder node |
| `POST` | `/api/v1/code/files` | — | Create or upload a code file (`<= 500 KB`) |
| `PUT` | `/api/v1/code/files/{id}` | — | Update folder/file metadata or source content |
| `DELETE` | `/api/v1/code/files/{id}` | — | Delete a folder or file |

### Badges, Backup Sync & Owner Admin

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/v1/badges` | Authenticated (`date` optional) | Fetch earned Golden/Platinum badges and active period unlock progress |
| `GET` | `/api/v1/system/backup-status` | Authenticated | Return primary-to-local backup sync status, timestamp, and synced row count |
| `POST` | `/api/v1/system/backup-sync` | Authenticated | Manually trigger an immediate Neon-to-local backup replication |
| `GET` | `/api/v1/admin/overview` | **`OWNER` Only** | Return registered user metrics, login counts, and recent `user_activity_logs` |

---

## Project Structure

```text
LifeStack/
├── backend/                          # Spring Boot 3.4.5 (Java 21, Maven)
│   ├── Dockerfile                    # Multi-stage Maven + Temurin 21 JRE Alpine (extracted JAR)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/lifestack/
│       │   ├── admin/                # Owner-only activity & user analytics
│       │   ├── auth/                 # Auth, Google OIDC, HMAC Bearer tokens, RBAC bootstrap
│       │   ├── badge/                # Weekly Golden & Monthly Platinum rewards
│       │   ├── codevault/            # Hierarchical folders & code files
│       │   ├── common/               # ApiResponse, ApiError, BaseEntity, HealthController
│       │   ├── config/               # SecurityFilterChain, CORS, OAuth2, properties
│       │   ├── dashboard/            # Overview, streaks & weekly chart APIs
│       │   ├── goal/                 # Goals & weighted milestones
│       │   ├── job/                  # Job application pipeline tracking
│       │   ├── learning/             # Technologies & checklist topics
│       │   ├── report/               # Dynamic weekly progress reports
│       │   ├── sync/                 # Neon-to-local PostgreSQL BackupSyncService
│       │   └── task/                 # Daily & recurring tasks
│       └── main/resources/
│           ├── application.yml
│           ├── application-local.yml
│           ├── application-prod.yml
│           └── db/migration/         # Flyway SQL migrations (V1 - V6)
├── frontend/                         # Angular 19 + Tailwind CSS + Apache ECharts + Lucide
│   ├── vercel.json
│   └── src/app/
│       ├── core/                     # Auth, TokenStore, TabCache, ServerWakeup, Theme, API services
│       ├── shared/                   # Echart, CodeWindow, StreakCalendar, Wakeup & Loader overlays
│       ├── layout/                   # AppShell, Sidebar, Header
│       └── features/                 # Lazy-loaded feature modules
├── .env.example
├── STUDY_GUIDE.md
└── README.md
```

---

## Local Development Setup

### Prerequisites
- **Java 21** & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **PostgreSQL 15+**

### 1. Database Setup
```sql
CREATE DATABASE lifestack;
```

### 2. Backend
Configure `.env` (or rely on the default `local` profile):
```bash
cd backend
mvn spring-boot:run
```
Flyway automatically applies migrations `V1`–`V6` on startup. Health check: `GET http://localhost:8080/api/v1/health`.

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200`.

---

## Environment Variables

| Variable | Description | Default / Example |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile (`local` or `prod`) | `local` |
| `PORT` | Backend HTTP port | `8080` |
| `DATABASE_URL` | Primary PostgreSQL JDBC URL | `jdbc:postgresql://localhost:5432/lifestack` |
| `DATABASE_USERNAME` | Primary database user | `postgres` |
| `DATABASE_PASSWORD` | Primary database password | `postgres` |
| `FRONTEND_ORIGIN` | Allowed CORS origin (no trailing slash) | `http://localhost:4200` |
| `APP_SECURITY_SECRET` | Secret key signing HMAC-SHA256 Bearer tokens | Dev secret locally |
| `APP_AUTH_TOKEN_TTL_MINUTES` | Bearer token & session expiration TTL | `30` |
| `LIFESTACK_ADMIN_EMAIL` | Optional bootstrap email for owner account | — |
| `LIFESTACK_ADMIN_PASSWORD` | Optional bootstrap password for owner account | — |
| `LIFESTACK_ADMIN_NAME` | Optional owner display name | — |
| `GOOGLE_CLIENT_ID` | Google OAuth2 Client ID | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2 Client Secret | — |
| `BACKUP_DATABASE_URL` | Optional local PostgreSQL JDBC URL for mirror sync | — |
| `BACKUP_DATABASE_USERNAME` | Local backup DB username | — |
| `BACKUP_DATABASE_PASSWORD` | Local backup DB password | — |
| `BACKUP_SYNC_INTERVAL_MS` | Background backup sync interval (ms) | `120000` |

> **Google OAuth2 Redirect URI:** Add `http://localhost:8080/login/oauth2/code/google` (local) and `https://<your-render-host>/login/oauth2/code/google` (production) in Google Cloud Console.

---

## Deployment & Backups

### Database — Neon PostgreSQL
1. Create a Neon project and database.
2. Configure `DATABASE_URL` with SSL (`jdbc:postgresql://<host>/<db>?sslmode=require`).
3. Flyway runs `V1`–`V6` automatically on startup.

### Backend — Render (Docker)
1. Set Root Directory to `backend` and Runtime to **Docker** (`backend/Dockerfile`).
2. Set `SPRING_PROFILES_ACTIVE=prod`, `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `APP_SECURITY_SECRET`, `FRONTEND_ORIGIN`, and Google OAuth credentials.
3. Health Check Path: `/actuator/health`.

### Frontend — Vercel
1. Set Root Directory to `frontend`.
2. Build Command: `npm run build` · Output Directory: `dist/frontend/browser`.
3. Point `frontend/src/environments/environment.prod.ts` to your Render API base URL.
4. `frontend/vercel.json` handles SPA rewrites.

### Manual Backup & Restore (`pg_dump` / `pg_restore`)
```bash
# Backup Neon database
pg_dump "postgresql://<user>:<password>@<host>/<db>?sslmode=require" \
  --format=custom --no-owner --no-acl -f lifestack_backup_$(date +%Y%m%d).dump

# Restore to target PostgreSQL
pg_restore --dbname="postgresql://<user>:<password>@<host>/<db>?sslmode=require" \
  --clean --if-exists --no-owner --no-acl lifestack_backup_YYYYMMDD.dump
```
