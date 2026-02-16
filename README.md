# Event Chart Exercise (Monorepo)

Small starter repository for a front/back exercise.

## Goal

The applicant receives a simplified chart page and must implement:

1. **Create an event from the chart** (UI + backend flow)
2. **Edit an existing event from the chart** (UI + backend flow)

No annotation-related code is included in this setup.

## Workspace layout

This repository keeps **three Yarn workspaces**:

- `packages/front` (React + Mantine + React Query)
- `packages/back` (Express + Prisma + PostgreSQL)
- `packages/types` (shared frontend/backend contracts)

## Prerequisites

- Node.js 20+
- Yarn 4
- Docker / Docker Compose

## Local setup

1. Install dependencies:

```bash
yarn
```

2. Start Postgres:

```bash
docker compose up -d
```

3. Configure environment files:

```bash
cp packages/back/.env.example packages/back/.env
cp packages/front/.env.example packages/front/.env
```

4. Push Prisma schema and seed demo org data:

```bash
yarn workspace @exercise/back db:push
yarn workspace @exercise/back db:seed
```

5. Start apps:

```bash
yarn dev:back
yarn dev:front
```

Frontend: http://localhost:5173  
Backend: http://localhost:8000

---

## Backend details

- Docker Compose starts a local Postgres instance
- Prisma schema has two models: `Org` and `Event` (one-to-many relation)
- The `GET /api/chart` endpoint is fully implemented as a reference

The backend exposes:

- `GET /api/chart` (implemented starter endpoint)
- `POST /api/events` (**TODO for applicant**)
- `PATCH /api/events/:eventId` (**TODO for applicant**)

---

## Frontend details

The starter page (`EventChartExercisePage`) renders:

- A 30-day trend **line chart** (Recharts) with orange markers for existing events
- An **events table** listing current events with an Edit button
- Click handlers that capture the selected chart point / event into local state

What the applicant must build:

- **Create-event modal/form** — opens when a chart point is clicked, validated, and submitted via a mutation hook
- **Edit-event modal/form** — opens when an event marker or table Edit button is clicked
- **React Query mutation hooks** in `queries.ts` (`useCreateEventMutation`, `useUpdateEventMutation`) that call the backend and refresh chart data on success

Useful packages already installed: `@mantine/core`, `@mantine/form`, `@mantine/hooks`, `@mantine/notifications`, `mantine-form-zod-resolver`, `zod`, `@tanstack/react-query`, `axios`.

---

## Suggested exercise brief for applicants

Implement the full event lifecycle from the chart:

1. Click a chart point to open a create-event form (modal)
2. Click an existing event marker (or table Edit button) to open an edit form
3. Validate inputs on the client side before submission
4. Write the React Query mutation hooks that call the backend endpoints
5. Implement the backend `POST /api/events` and `PATCH /api/events/:eventId` endpoints
6. Refresh chart/event data after a successful mutation
7. Keep the UI clean and easy to use

### Acceptance criteria

- Event create flow is functional end-to-end (frontend form + mutation + backend endpoint)
- Event edit flow is functional end-to-end (frontend form + mutation + backend endpoint)
- Forms use proper validation (e.g. Zod + Mantine form)
- Mutations invalidate/refresh chart data on success
- Error states are handled and surfaced in the UI (notifications)
- Code remains readable and maintainable
