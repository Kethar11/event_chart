# Front-End Guide (Exercise Version)

This package is the simplified front-end for the event-chart exercise.

## Core architecture

1. **Data fetching uses React Query hooks** in `src/exercise/queries.ts`.
2. **Pages using queries must use `QueryWrapper`** for loading/error/empty states.
3. **Mutations own side-effects** (notifications + cache invalidation) in query hooks.
4. **Boolean state uses `useDisclosure`** from `@mantine/hooks`.
5. **Forms with validation use Mantine Form + Zod resolver** (`zod4Resolver`).

## Styling and UI

- Use Mantine components for layout and structure (`Stack`, `Group`, `Grid`, etc.).
- Keep ad-hoc CSS to a minimum.

## Package conventions

- Shared API contracts come from `@exercise/types`.
- API calls go through `src/exercise/apiClient.ts`.

## Required local checks before commit

Run from repo root:

```bash
yarn install
yarn workspace @exercise/types build
yarn workspace @exercise/front types
yarn workspace @exercise/back types
yarn build
```
