# LifeStack

**Tagline:** Organize. Learn. Build. Grow.

LifeStack is a private, single-user personal productivity and developer workspace built with **Angular**, **Tailwind CSS**, **Spring Boot 3 (Java 21)**, and **PostgreSQL (Flyway)**.

---

## Modules

1. **Dashboard** — Daily summary, task completion progress, active goals, learning progress, recent code files, and weekly overview.
2. **Daily Tasks** — Date-wise tasks with Markdown descriptions, priority levels (`LOW`, `MEDIUM`, `HIGH`), status tracking (`PENDING`, `COMPLETED`, `CANCELLED`), and manual rescheduling.
3. **Goals & Milestones** — Long-term goals with weighted milestones (`Completed milestone weights / Total milestone weights × 100`).
4. **Technology & Learning Tracker** — Track technologies and individual topics with automatic completion percentages.
5. **Code Library / Code Vault** — Nested folders and read-only Monaco Editor code files (up to 500 KB) with syntax highlighting, copy, download, and optional GitHub URL references.
6. **Weekly Progress Report** — Dynamically computed weekly productivity summary and charts derived from existing records.

---

## Project Structure

```text
LifeStack/
├── backend/                     # Spring Boot 3 (Java 21, Maven)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/lifestack/
│       │   ├── auth/            # Authentication & single-user session
│       │   ├── codevault/       # Folders & code files
│       │   ├── common/          # BaseEntity, ApiResponse, ApiError, Health, exceptions
│       │   ├── config/          # Security, CORS, properties
│       │   ├── dashboard/       # Aggregated overview endpoints
│       │   ├── goal/            # Goals & weighted milestones
│       │   ├── learning/        # Technologies & topics
│       │   ├── report/          # Dynamic weekly progress reports
│       │   ├── settings/        # Workspace settings
│       │   └── task/            # Daily tasks
│       └── main/resources/
│           ├── application.yml
│           ├── application-local.yml
│           ├── application-prod.yml
│           └── db/migration/    # Flyway SQL migrations
├── frontend/                    # Angular 19 + Tailwind CSS + Lucide
│   ├── vercel.json
│   └── src/app/
│       ├── core/                # Auth, guards, interceptors, theme & API services
│       ├── shared/              # Reusable UI components, pipes, directives
│       ├── layout/              # Sidebar, header, app shell
│       └── features/            # Lazy-loaded feature pages
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Development

### Prerequisites
- **Java 21** & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **PostgreSQL 15+** (local instance with a `lifestack` database)

### 1. Database Setup
```sql
CREATE DATABASE lifestack;
```

### 2. Backend
Copy `.env.example` values or export environment variables as needed:
```bash
cd backend
mvn spring-boot:run
```
Flyway automatically applies `V1__init_schema.sql` on startup.
Health check: `GET http://localhost:8080/api/v1/health`

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200`.

---

## Environment Variables

| Variable | Description | Default (Local) |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile (`local` or `prod`) | `local` |
| `PORT` | Backend HTTP port | `8080` |
| `DATABASE_URL` | PostgreSQL JDBC URL (`jdbc:postgresql://...`) | `jdbc:postgresql://localhost:5432/lifestack` |
| `DATABASE_USERNAME` | PostgreSQL user | `postgres` |
| `DATABASE_PASSWORD` | PostgreSQL password | `postgres` |
| `FRONTEND_ORIGIN` | Allowed CORS origin | `http://localhost:4200` |
| `LIFESTACK_ADMIN_EMAIL` | One-time bootstrap email for the single user | `owner@lifestack.local` (local profile) |
| `LIFESTACK_ADMIN_PASSWORD` | One-time bootstrap password for the single user | `LifeStack123!` (local profile) |
| `LIFESTACK_ALLOWED_GOOGLE_EMAIL` | Authorized Google email for OAuth2 sign-in | — |
| `GOOGLE_CLIENT_ID` | Optional Google OAuth2 Client ID | — |
| `GOOGLE_CLIENT_SECRET` | Optional Google OAuth2 Client Secret | — |
| `APP_SECURITY_SECRET` | Application security secret (production) | — |

> **Google OAuth2 Redirect URI:** Add `http://localhost:8080/login/oauth2/code/google` (local) and `https://<your-backend-host>/login/oauth2/code/google` (production) in Google Cloud Console.

---

## Deployment

### Database (Neon PostgreSQL)
1. Create a Neon project and database.
2. Copy the JDBC connection string with SSL enabled:
   `jdbc:postgresql://<host>/<db>?sslmode=require`
3. Flyway runs migrations automatically when the backend boots.

### Backend (Render)
1. Connect the repository and set Root Directory to `backend` (using `backend/Dockerfile`).
2. Set `SPRING_PROFILES_ACTIVE=prod` along with `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, and `FRONTEND_ORIGIN`.
3. Health Check Path: `/actuator/health`.

### Frontend (Vercel)
1. Connect the repository and set Root Directory to `frontend`.
2. Build command: `npm run build` | Output directory: `dist/frontend/browser`.
3. Update `src/environments/environment.prod.ts` with your Render backend URL.
4. `frontend/vercel.json` handles SPA route rewrites.

---

## Database Backups & Restore (Neon / PostgreSQL)

### Backup
```bash
pg_dump "postgresql://<user>:<password>@<host>/<db>?sslmode=require" \
  --format=custom --no-owner --no-acl -f lifestack_backup_$(date +%Y%m%d).dump
```

### Restore
```bash
pg_restore --dbname="postgresql://<user>:<password>@<host>/<db>?sslmode=require" \
  --clean --if-exists --no-owner --no-acl lifestack_backup_YYYYMMDD.dump
```
