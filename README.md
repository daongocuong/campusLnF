# Campus Lost & Found

Developer: Đào Ngọc Cường

Campus Lost & Found is a campus-focused lost-and-found system with a Spring
Boot backend and a React frontend. The application supports social-style item
posting, search, matching, private conversations, notifications, reports,
staff moderation, and admin operations.

## Tech Stack

- Backend: Java 21, Spring Boot 3, Spring Web, Spring Security, Spring Data
  JPA, Bean Validation, JWT, Flyway, PostgreSQL.
- Frontend: React, TypeScript, Vite, React Router, Tailwind CSS,
  shadcn-style primitives, Axios, TanStack Query, React Hook Form, Zod,
  Lucide React.
- Database: PostgreSQL with Flyway-managed migrations.
- Storage: local filesystem storage for uploaded item images, served through
  `/uploads/**`.

## Architecture

```text
React/Vite frontend
      |
      | /api and /uploads through Vite proxy in development
      v
Spring Boot REST API
      |
      | JPA / Flyway
      v
PostgreSQL
```

The backend is the security and business-rule authority. The frontend role
guards improve UX but do not replace backend authorization.

## Roles

- `USER`: register, login, post LOST/FOUND items, upload images, search,
  view matches for owned active items, chat, receive notifications, report
  suspicious items, manage own posts.
- `STAFF`: access staff dashboard, moderate items, hide/restore/reject posts,
  review and resolve/reject user reports.
- `ADMIN`: access admin dashboard, manage users, manage categories, and review
  audit logs.

## Main Features

- JWT authentication with `/api/auth/register`, `/api/auth/login`, and
  `/api/auth/me`.
- LOST/FOUND item CRUD with image upload and local `/uploads/**` serving.
- Home feed and search over active visible items.
- Rule-based matching between opposite post types.
- REST-based private conversations with polling and unread counts.
- Notifications for matching, messages, moderation, report status, and system
  events.
- User item reports and "My Reports".
- STAFF moderation and report review.
- ADMIN dashboard, user management, category management, and audit logs.

## Database

Default development database:

```text
jdbc:postgresql://localhost:5432/campus_lost_found
```

Flyway migrations live in:

```text
src/main/resources/db/migration
```

Hibernate runs with:

```text
spring.jpa.hibernate.ddl-auto=validate
```

Flyway owns schema creation and updates.

## Environment Variables

Backend:

```text
SERVER_PORT=8080
DB_URL=jdbc:postgresql://localhost:5432/campus_lost_found
DB_USERNAME=postgres
DB_PASSWORD=<your-local-postgresql-password>
JWT_SECRET=<at-least-32-random-bytes>
JWT_EXPIRATION=3600000
FILE_STORAGE_LOCAL_ROOT=uploads
FILE_STORAGE_PUBLIC_URL_PREFIX=/uploads
FILE_STORAGE_MAX_FILE_SIZE=5MB
```

Frontend:

```text
VITE_API_BASE_URL=/api
```

Do not commit real database passwords or JWT secrets.

## How To Run Backend

PowerShell:

```powershell
$env:DB_PASSWORD="<your-local-postgresql-password>"
$env:JWT_SECRET="<at-least-32-random-bytes>"
.\mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

Health check:

```text
GET http://localhost:8080/api/health
```

## How To Run Frontend

```bash
cd campus-lost-found-frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Vite proxies `/api` and `/uploads` to `http://localhost:8080` during
development.

## Quality Checks

Backend:

```bash
mvnw.cmd test
```

Frontend:

```bash
cd campus-lost-found-frontend
npm run lint
npm run build
```

## Main API / Module Overview

- `auth`: register, login, current user, JWT.
- `user`: accounts, roles, account status.
- `item`: LOST/FOUND posts, ownership, images, resolve/close, moderation
  state.
- `category`: public categories and admin category management.
- `location`: campus location hierarchy.
- `matching`: rule-based candidate scoring.
- `conversation`: REST chat, messages, unread/read state.
- `notification`: notification list, unread count, mark read/read-all.
- `report`: item reports and staff report workflow.
- `admin`: dashboard, users, categories.
- `audit`: admin audit log API.
- `storage`: local uploaded image storage and public resource serving.

## Future Improvements

- WebSocket realtime chat.
- Cloud image storage.
- Elasticsearch.
- AI-assisted matching.
- Email/push notifications.
