# Campus Lost & Found Frontend

Developer: Đào Ngọc Cường

React frontend for Campus Lost & Found. It runs as an independent Vite project
beside the Spring Boot backend.

## Tech Stack

- React + TypeScript + Vite.
- React Router.
- Tailwind CSS with theme variables.
- shadcn-style local UI primitives.
- Axios centralized API client.
- TanStack Query.
- React Hook Form + Zod.
- Lucide React.

## Architecture

```text
src/
├── api/
├── components/
├── features/
├── hooks/
├── layouts/
├── pages/
├── routes/
├── types/
└── utils/
```

Feature folders cover auth, items, search, matching, conversations,
notifications, reports, staff, and admin. Layouts are separated into USER,
STAFF, ADMIN, and auth surfaces.

## Roles

- `USER`: main social lost-and-found experience.
- `STAFF`: moderation and report review dashboard.
- `ADMIN`: system dashboard, users, categories, and audit logs.

## Main Features

- Auth restore, login/register forms, protected routes, role guards.
- Facebook-inspired USER shell with feed, search, item cards, bottom nav on
  mobile.
- Item create/edit, image upload, My Posts, resolve/close.
- Search filters and matching results.
- REST polling chat with unread count.
- Notifications dropdown/page and user report flow.
- STAFF and ADMIN dashboards based on existing backend APIs.

## Requirements

- Node.js 24+.
- npm 11+.
- Backend running at `http://localhost:8080`.

## Environment Variables

`.env.example`:

```text
VITE_API_BASE_URL=/api
```

No secrets belong in frontend environment variables.

## How To Run

```bash
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Build And Lint

```bash
npm run lint
npm run build
```

## Vite Proxy

In development the frontend calls relative paths:

```text
/api/...
/uploads/...
```

Vite proxies both to:

```text
http://localhost:8080
```

This avoids adding local-development CORS changes to the backend.

## Future Improvements

- WebSocket realtime chat.
- Cloud image storage.
- Elasticsearch.
- AI-assisted matching.
- Email/push notifications.
