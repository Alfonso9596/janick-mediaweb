# janick-mediaweb

janick-mediaweb is a Vue 3 single-page application for browsing and administering media and
other personal collections. It includes catalog views for movies, series, games, music,
recipes, and software, plus role-based administration for users and category metadata.

## Features

- Authenticated catalog and detail pages for movies, series, games, music, recipes, and
  software
- Pagination, search, ratings, comments, file uploads, and rich-text editing
- Administrator views for users, genres, platforms, and recipe meal types
- Role-aware routing for `USER` and `ADMIN` users
- PrimeVue, Tailwind CSS, PrimeFlex, and Sass-based UI
- Pinia state management and Axios API/network modules

## Technology stack

- Vue 3 and Vue Router
- TypeScript and Vite
- Pinia
- PrimeVue and PrimeUI themes
- Tailwind CSS, PrimeFlex, and Sass
- Axios
- ESLint and Prettier

## Prerequisites

- Node.js `20.19+` or `22.12+`
- npm
- A compatible backend API running and accessible to the frontend

## Getting started

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Create or update `.env` in the project root:

   ```dotenv
   VITE_API_URL=http://localhost:8080
   # Optional: VITE_PRIME_LICENSE=<your PrimeUI license>
   ```

   `VITE_API_URL` is the backend origin. The application sends API requests to
   `${VITE_API_URL}/api`.

   `VITE_PRIME_LICENSE` is optional and enables PrimeUI license registration when
   provided. Do not commit a real license or other secret values.

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Open the local URL printed by Vite.

## Available scripts

| Command                | Description                                     |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Start the Vite development server               |
| `npm run build`        | Run type-checking and create a production build |
| `npm run build-only`   | Create a production build without type-checking |
| `npm run preview`      | Preview the production build locally            |
| `npm run type-check`   | Run Vue/TypeScript type-checking                |
| `npm run lint`         | Run ESLint without modifying files              |
| `npm run lint:fix`     | Run ESLint and apply fixes                      |
| `npm run format`       | Format the repository with Prettier             |
| `npm run format:check` | Check repository formatting                     |

## Project structure

```text
src/
  api/
    networks/       API endpoint modules
    http.ts         Axios clients
  assets/           Global styles and layout styles
  components/       Reusable application components
  layout/           Public and administration layouts
  router/           Route definitions and navigation guards
  stores/           Pinia stores
  types/            Shared TypeScript declarations
  views/            Route-level pages
```

Configuration files for Vite, TypeScript, ESLint, Prettier, PostCSS, and Tailwind are in
the project root.

## Backend API

The frontend expects a backend under `/api` on `VITE_API_URL`. Network modules in
`src/api/networks/` cover authentication, catalogs, comments, files, search, genres,
platforms, meal types, and administration.

The backend must provide compatible authentication and authorization endpoints for
role-based routes to work as intended.

## Development conventions

See [CODING_CONVENTIONS.md](./CODING_CONVENTIONS.md) for formatting, TypeScript, Vue,
styles, and contribution conventions.

Before submitting changes, run:

```sh
npm run lint
npm run type-check
npm run build
npm run format:check
```

The project may not currently pass `format:check` repository-wide; use targeted formatting
for changed files unless a broader formatting update is intentional.
