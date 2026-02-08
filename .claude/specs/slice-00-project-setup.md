# Slice 00 — Project Setup

## Description

Bootstrap the full-stack project: Rails API backend, Vite + React frontend, tooling, dev scripts, and smoke tests. This slice produces a running "hello world" across both servers with proxy wiring confirmed.

## Dependencies

None — this is the foundation slice.

## What It Builds

### Backend (Rails API)

- `rails new tailor_ai_api --api --database=postgresql --skip-javascript --skip-asset-pipeline`
- Ruby 3.3 / Rails 7.2
- PostgreSQL database (`tailor_ai_development`, `tailor_ai_test`)
- CORS configuration via `rack-cors` gem — allow `localhost:5173` in development
- Health-check endpoint: `GET /api/v1/health` → `{ status: "ok" }`
- API versioning namespace: `Api::V1`
- RSpec setup with `rspec-rails`, `factory_bot_rails`, `shoulda-matchers`, `webmock`, `database_cleaner-active_record`
- Gemfile includes: `ruby_llm`, `nokogiri`, `httparty`

### Frontend (Vite + React)

- `npm create vite@latest client -- --template react-ts`
- Install and configure:
  - Tailwind CSS v4
  - shadcn/ui (init with New York style, slate base color)
  - React Router v7
  - TanStack Query
- Vite proxy config: `/api` → `http://localhost:3000`
- API client utility: `client/src/lib/api.ts` — thin `fetch` wrapper that prefixes `/api/v1`
- App entry renders a placeholder page that fetches `/api/v1/health` and displays the status

### Dev Tooling

- `Procfile.dev`:
  ```
  api: bin/rails server -p 3000
  web: cd client && npm run dev
  ```
- `bin/dev` script using `foreman start -f Procfile.dev`
- `.gitignore` covering Rails + Node artifacts
- Root-level `README.md` with quick-start instructions

### Project Structure

```
/
├── app/                    # Rails app
├── config/
├── db/
├── spec/
├── client/                 # Vite + React app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   └── App.tsx
│   ├── tailwind.config.ts
│   └── vite.config.ts
├── Gemfile
├── Procfile.dev
├── bin/dev
└── CLAUDE.md
```

## Tests

### Backend
- `spec/requests/health_spec.rb` — `GET /api/v1/health` returns 200 with `{ status: "ok" }`
- RSpec runs green with `bundle exec rspec`

### Frontend
- `client/src/App.test.tsx` — smoke test that App renders without crashing
- Vitest runs green with `cd client && npm test`

## Acceptance Criteria

- [ ] `bin/dev` starts both Rails (3000) and Vite (5173) servers
- [ ] `curl localhost:3000/api/v1/health` returns `{"status":"ok"}`
- [ ] Browser at `localhost:5173` renders the app and shows health status
- [ ] `bundle exec rspec` passes
- [ ] `cd client && npm test` passes
- [ ] PostgreSQL databases created and migrated
- [ ] Git repo initialized with initial commit
