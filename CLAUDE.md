# Tailor AI — Coding Guidelines

## Project Structure

```
/                           # Rails API root
├── app/
│   ├── controllers/api/v1/ # Versioned API controllers
│   ├── models/             # ActiveRecord models
│   └── services/           # Service objects (business logic)
├── config/
├── db/
├── spec/                   # RSpec tests
│   ├── models/
│   ├── requests/api/v1/
│   ├── services/
│   └── factories/
├── client/                 # Vite + React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── hooks/          # Custom React hooks (TanStack Query wrappers)
│   │   ├── lib/            # Utilities (API client, helpers)
│   │   ├── types/          # TypeScript type definitions
│   │   └── __tests__/      # Integration tests
│   └── vite.config.ts
├── .claude/specs/          # SDD spec slices
└── CLAUDE.md               # This file
```

## Backend Conventions (Ruby / Rails)

- **Rails API-only mode** — no views, no asset pipeline
- **API versioning**: all endpoints under `Api::V1` namespace, prefixed `/api/v1/`
- **Service objects** for business logic — controllers stay thin (validate params, call service, render response)
- **Naming**: services end with `Service` (e.g., `ResumeTailorService`), called with `#call` instance method
- **Strong parameters** in controllers — never pass `params` directly to models
- **ActiveRecord Encryption** for sensitive fields (API keys)
- **Enums** use integer backing columns with explicit mapping
- **No gems for JSON serialization** — use plain hashes or `as_json` overrides in controllers
- **Error responses** always return JSON: `{ error: "message" }` or `{ errors: { field: ["message"] } }`

## Frontend Conventions (React / TypeScript)

- **TypeScript strict mode** — no `any` types, explicit return types on hooks
- **Functional components only** — no class components
- **shadcn/ui** for all UI primitives — don't install other component libraries
- **TanStack Query** for all server state — no `useEffect` + `fetch` patterns
- **Custom hooks** wrap TanStack Query calls (e.g., `useSettings`, `useHistory`)
- **API client** (`src/lib/api.ts`) is the single point for all HTTP calls
- **Types** live in `src/types/` — one file per domain (e.g., `settings.ts`, `tailor.ts`)
- **Pages** are in `src/pages/` — one component per route
- **Components** are in `src/components/` — reusable across pages
- **No prop drilling** beyond 2 levels — use context or composition instead
- **Tailwind CSS** for all styling — no CSS modules, no styled-components
- **Import paths**: use `@/` alias mapped to `src/`

## Testing Rules

### Backend (RSpec)
- **Request specs** for all controller actions — no controller specs
- **Model specs** for validations, scopes, and custom methods
- **Service specs** for all service objects
- **FactoryBot** for test data — no fixtures
- **WebMock** enabled globally — no real HTTP calls in tests
- **Stub external services** (LLM, HTTP scraping) — never make real API calls
- **shoulda-matchers** for one-liner validation tests
- Run with: `bundle exec rspec`

### Frontend (Vitest)
- **React Testing Library** — test behavior, not implementation
- **User-event** for interactions — avoid `fireEvent` where possible
- **MSW (Mock Service Worker)** for API mocking in integration tests
- **No snapshot tests** — they're brittle and low-value
- **Test file co-location**: unit tests next to source files (`Component.test.tsx`), integration tests in `src/__tests__/integration/`
- Run with: `cd client && npm test`

## Git Conventions

- **Commit messages**: imperative mood, 50-char subject line, blank line, then body if needed
- **Format**: `type: subject` where type is one of: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`
- **Examples**:
  - `feat: add settings API endpoint`
  - `fix: mask API key in settings response`
  - `test: add integration tests for tailor flow`
- **One logical change per commit** — don't bundle unrelated changes
- **Spec slices map to feature branches** — one branch per slice if desired

## System-Level Dependencies

When a task requires installing system-level software (Ruby versions, databases, CLI tools, etc.),
**do not** attempt to check for or install them automatically. Instead:
- List exactly what the user needs to install with copy-pasteable commands
- Prompt the user to install them and confirm before proceeding
- This saves context/tokens and avoids permission issues

## Dev Commands

```bash
# Start both servers
bin/dev

# Backend only
bin/rails server -p 3000

# Frontend only
cd client && npm run dev

# Run all backend tests
bundle exec rspec

# Run all frontend tests
cd client && npm test

# Run a specific backend test file
bundle exec rspec spec/requests/api/v1/settings_spec.rb

# Run a specific frontend test file
cd client && npx vitest run src/pages/SettingsPage.test.tsx

# Database
bin/rails db:create db:migrate
bin/rails db:migrate RAILS_ENV=test
```
