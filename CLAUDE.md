# Tailor AI

A local web application that tailors resumes to specific job postings using LLMs. Rails API backend + React/TypeScript frontend.

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend | Ruby (rbenv), Rails (API-only) | 3.3.6, 8.1.2 |
| Frontend | React, TypeScript, Vite | 19.2, 5.9, 7.3 |
| Styling | Tailwind CSS v4, shadcn/ui (New York) | 4.1 |
| Database | PostgreSQL | — |
| LLM | ruby_llm gem (OpenAI, Anthropic, Ollama, Gemini) | — |
| Scraping | Nokogiri + HTTParty | — |
| Routing | React Router v7 (data router) | 7.13 |
| Server State | TanStack Query v5 | 5.90 |
| Backend Tests | RSpec, FactoryBot, WebMock, shoulda-matchers | — |
| Frontend Tests | Vitest, React Testing Library, MSW v2, vitest-axe | — |

## Project Structure

```
/                               # Rails API root
├── app/
│   ├── controllers/
│   │   ├── application_controller.rb      # Includes ErrorHandling concern
│   │   ├── concerns/
│   │   │   └── error_handling.rb          # Global rescue_from handlers
│   │   └── api/v1/
│   │       ├── health_controller.rb       # GET /api/v1/health
│   │       ├── settings_controller.rb     # CRUD + activate /api/v1/settings
│   │       ├── job_scraper_controller.rb  # POST /api/v1/job_scraper
│   │       └── tailoring_sessions_controller.rb  # CRUD sessions
│   ├── models/
│   │   ├── llm_setting.rb                 # Named LLM configs (encrypted api_key, one active)
│   │   └── tailoring_session.rb           # Resume tailoring records
│   └── services/
│       ├── job_scraper_service.rb          # URL → plain text extraction
│       ├── llm_service.rb                 # ruby_llm wrapper
│       └── resume_tailor_service.rb       # Orchestrates tailoring flow
├── config/
│   ├── routes.rb
│   └── initializers/
│       ├── active_record_encryption.rb    # Encryption keys from ENV
│       └── cors.rb                        # Allows localhost:5173
├── db/
│   └── schema.rb
├── spec/
│   ├── models/                            # Model validations, scopes, encryption
│   ├── requests/api/v1/                   # Full HTTP request/response specs
│   ├── services/                          # Isolated unit specs
│   └── factories/                         # FactoryBot definitions
├── client/                                # Vite + React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                        # shadcn/ui primitives (13 components)
│   │   │   ├── Layout.tsx                 # Sidebar + mobile sheet + theme toggle
│   │   │   ├── ErrorBoundary.tsx          # React error boundary
│   │   │   ├── ErrorState.tsx             # Error display card
│   │   │   ├── ResultPanel.tsx            # Tailored resume display + copy
│   │   │   ├── SessionCard.tsx            # History session card (expandable)
│   │   │   └── ThemeProvider.tsx          # Light/dark/system theme via context
│   │   ├── pages/
│   │   │   ├── TailorPage.tsx             # Main form: resume + job desc → tailor
│   │   │   ├── HistoryPage.tsx            # Paginated session history
│   │   │   └── SettingsPage.tsx           # Named LLM settings list + add/edit dialog
│   │   ├── hooks/
│   │   │   ├── useSettings.ts             # CRUD + activate hooks for settings
│   │   │   ├── useJobScraper.ts           # Mutation: URL → job text
│   │   │   ├── useTailorResume.ts         # Mutation: create tailoring session
│   │   │   ├── useHistory.ts              # Query + delete mutation for sessions
│   │   │   └── usePersistedForm.ts        # Debounced localStorage draft persistence
│   │   ├── lib/
│   │   │   ├── api.ts                     # HTTP client (single point for all API calls)
│   │   │   ├── queryClient.ts             # TanStack Query client config
│   │   │   └── utils.ts                   # cn() helper (clsx + tailwind-merge)
│   │   ├── types/
│   │   │   ├── settings.ts                # Settings interface
│   │   │   └── tailor.ts                  # TailoringSession, HistoryResponse, etc.
│   │   ├── mocks/
│   │   │   ├── handlers.ts                # MSW request handlers for all endpoints
│   │   │   └── server.ts                  # MSW setupServer
│   │   ├── __tests__/integration/         # Full-app integration tests
│   │   ├── test/setup.ts                  # jsdom polyfills + test matchers
│   │   ├── router.tsx                     # createBrowserRouter config
│   │   └── main.tsx                       # App entry: providers + router
│   ├── components.json                    # shadcn/ui config
│   ├── vite.config.ts                     # Dev proxy: /api → localhost:3000
│   └── vitest.config.ts                   # Test config with jsdom
├── Procfile.dev                           # Foreman: api + web processes
├── bin/dev                                # Starts foreman
└── CLAUDE.md                              # This file
```

## API Endpoints

All endpoints are under the `Api::V1` namespace at `/api/v1/`.

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/v1/health` | Health check → `{ status: "ok" }` |
| GET | `/api/v1/settings` | List all LLM settings (API keys masked) |
| POST | `/api/v1/settings` | Create a new LLM setting |
| GET | `/api/v1/settings/:id` | Fetch single LLM setting |
| PATCH | `/api/v1/settings/:id` | Update an LLM setting |
| DELETE | `/api/v1/settings/:id` | Delete an LLM setting (204) |
| PATCH | `/api/v1/settings/:id/activate` | Set a setting as the active one |
| POST | `/api/v1/job_scraper` | Scrape job posting URL → plain text |
| GET | `/api/v1/tailoring_sessions` | Paginated session list (`?page=N`) |
| POST | `/api/v1/tailoring_sessions` | Create + execute tailoring session |
| GET | `/api/v1/tailoring_sessions/:id` | Fetch single session |
| DELETE | `/api/v1/tailoring_sessions/:id` | Delete session (204) |

**Error response format**: `{ error: "message" }` or `{ errors: { field: ["messages"] } }`

## Models

### LlmSetting
- **Columns**: `name` (string, unique, not null), `provider` (string, default "openai"), `model` (string, default "gpt-4o"), `api_key` (text, encrypted), `base_url` (string, nullable), `temperature` (float, default 0.7), `active` (boolean, default false)
- **Encryption**: `api_key` encrypted via ActiveRecord Encryption (non-deterministic)
- **Active setting**: one setting marked `active: true` at a time; access via `LlmSetting.active_setting`; switch via `setting.activate!`
- **Validations**: name presence + uniqueness, provider inclusion (`openai`, `anthropic`, `ollama`, `gemini`), temperature 0.0–2.0, URL format on `base_url`

### TailoringSession
- **Columns**: `original_resume` (text), `job_description` (text), `job_url` (string, nullable), `tailored_resume` (text, nullable), `provider` (string), `model` (string), `status` (integer enum), `error_message` (text, nullable)
- **Enum**: `status` → `{ pending: 0, processing: 1, completed: 2, failed: 3 }`
- **Scopes**: `.recent` (created_at DESC), `.completed`
- **Callback**: `before_validation :sanitize_text_fields` strips HTML tags

## Services

| Service | Responsibility |
|---------|---------------|
| `JobScraperService` | Fetches URL, parses HTML with Nokogiri, extracts text (main > article > body priority), removes nav/script/style, truncates to 15k chars. Returns `Result` data object. |
| `LlmService` | Configures ruby_llm per provider, sends system + user prompts, returns response text. |
| `ResumeTailorService` | Takes a `TailoringSession`, transitions status (pending → processing → completed/failed), calls `LlmService` with tailoring prompts, saves result. |

Services use `#call` instance method. `JobScraperService` returns a `Data.define(:success?, :text, :error)` result object.

## Frontend Architecture

### Routing (React Router v7, data router)
- `/` → TailorPage
- `/history` → HistoryPage
- `/settings` → SettingsPage
- Layout wraps all routes (sidebar nav + theme toggle)

### Provider Hierarchy
```
StrictMode → ErrorBoundary → QueryClientProvider → ThemeProvider → RouterProvider → Layout → [Page]
                                                                                          → Toaster (sonner)
```

### State Management
- **Server state**: TanStack Query (all API data)
- **Theme**: React Context (`ThemeProvider`)
- **Form state**: local `useState` per component
- **Draft persistence**: `usePersistedForm` hook (debounced localStorage, 500ms)
- **No global state library** (no Redux/Zustand)

### Key Patterns
- **API client** (`lib/api.ts`): generic `request<T>()`, custom `ApiError` class with status + data
- **Hooks wrap TanStack Query**: `useSettings`, `useCreateSetting`, `useUpdateSetting`, `useDeleteSetting`, `useActivateSetting`, `useHistory`, `useTailorResume`, `useJobScraper`
- **Mutation cache updates**: settings mutations use `invalidateQueries`; `useDeleteSession` invalidates queries
- **Form data splitting**: SettingsPage wrapper loads data → passes to SettingsForm component (avoids useEffect sync)
- **API key handling**: only sends `api_key` in PATCH if user modified the field (`apiKeyDirty` flag)
- **Navigation blocking**: `useBlocker` + `beforeunload` on TailorPage when form has content
- **Responsive layout**: desktop sidebar, mobile Sheet drawer

### shadcn/ui Components in Use
badge, button, card, dialog, input, label, select, separator, sheet, skeleton, sonner, tabs, textarea

### Dark Mode
- `ThemeProvider` manages light/dark/system preference
- Stored in localStorage (key: `"theme"`)
- Applies `.dark` class to `<html>`
- CSS variables in OKLCH color space (`:root` for light, `.dark` for dark)

## Backend Conventions

- **Rails API-only** — no views, no asset pipeline
- **API versioning**: `Api::V1` namespace, `/api/v1/` prefix
- **Thin controllers** — validate params, call service, render JSON
- **Service objects** for business logic — named with `Service` suffix, `#call` instance method
- **Strong parameters** — never pass raw `params` to models
- **ActiveRecord Encryption** for sensitive fields
- **Enums** use integer-backed columns with explicit mapping
- **JSON serialization** via plain hashes in private controller methods — no serializer gems
- **Error handling**: `ErrorHandling` concern with `rescue_from` (StandardError declared first/LIFO so it's matched last, then RecordNotFound → 404, ParameterMissing → 400)
- **API key masking**: first 3 + last 6 chars for keys ≥ 12 chars, `"***"` otherwise

## Frontend Conventions

- **TypeScript strict mode** — no `any`, explicit return types on hooks
- **Functional components only**
- **shadcn/ui** for all UI primitives — no other component libraries
- **TanStack Query** for all server state — no `useEffect` + `fetch`
- **Custom hooks** wrap TanStack Query (`useSettings`, `useHistory`, etc.)
- **API client** (`src/lib/api.ts`) — single point for all HTTP calls
- **Types** in `src/types/` — one file per domain
- **Pages** in `src/pages/` — one component per route
- **Components** in `src/components/` — reusable across pages
- **No prop drilling** beyond 2 levels — use context or composition
- **Tailwind CSS** for all styling — no CSS modules or styled-components
- **Import paths**: `@/` alias mapped to `src/` (configured in tsconfig, vite, vitest)
- **Icons**: lucide-react

## Testing

### Backend (RSpec)
- **Request specs** for all controller actions — no controller specs
- **Model specs** for validations, scopes, custom methods, encryption
- **Service specs** for all services, isolated with mocks
- **FactoryBot** for test data — no fixtures. Traits for variations (`:completed`, `:failed`)
- **WebMock** enabled globally — no real HTTP in tests
- **shoulda-matchers** for one-liner validation tests
- **Stub LLM calls** — never make real API calls; mock `LlmService` or `RubyLLM`

### Frontend (Vitest + React Testing Library)
- **Test behavior, not implementation** — query by role/text, not CSS selectors
- **user-event** for interactions — avoid `fireEvent`
- **MSW v2** for API mocking in integration tests (handlers in `src/mocks/handlers.ts`)
- **No snapshot tests**
- **Co-located unit tests**: `Component.test.tsx` next to source
- **Integration tests**: `src/__tests__/integration/` (settings flow, tailor flow, history flow, draft persistence, a11y)
- **Accessibility**: vitest-axe for axe checks on all pages
- **jsdom polyfills** (in `test/setup.ts`): pointer capture, scrollIntoView, matchMedia, localStorage

### Testing Gotchas
- Radix UI Select needs `hasPointerCapture`/`setPointerCapture`/`releasePointerCapture`/`scrollIntoView` polyfilled in jsdom
- `userEvent.setup()` replaces `navigator.clipboard` — don't mock it manually; use `await navigator.clipboard.readText()` to verify
- `useBlocker` requires `createMemoryRouter`, not `<MemoryRouter>`
- Sonner toasts don't render reliably in jsdom — skip toast text assertions in integration tests
- For async-loaded form data, split into wrapper + form component (data as props, `useState` initializer) instead of `useEffect` sync

## Dev Commands

```bash
# Start both servers (Rails on :3000, Vite on :5173)
bin/dev

# Backend only
bin/rails server -p 3000

# Frontend only
cd client && npm run dev

# Run all backend tests
bundle exec rspec

# Run all frontend tests
cd client && npm test

# Run specific test files
bundle exec rspec spec/requests/api/v1/settings_spec.rb
cd client && npx vitest run src/pages/SettingsPage.test.tsx

# Database
bin/rails db:create db:migrate
bin/rails db:migrate RAILS_ENV=test
```

## Git Conventions

- **Format**: `type: subject` — imperative mood, ≤ 50 char subject
- **Types**: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`
- **One logical change per commit**

## System-Level Dependencies

When a task requires installing system-level software (Ruby versions, databases, CLI tools, etc.), **do not** attempt to install automatically. List what the user needs with copy-pasteable commands and wait for confirmation.
