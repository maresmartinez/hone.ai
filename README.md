# Hone AI

> A local web app that rewrites your resume for a specific job posting using LLMs — paste your resume, drop in a job URL or description, and get a tailored result in seconds.

![Hone AI screenshot](docs/screenshot-hone-resume.png)

---

## Features

- **Resume honing** — send your resume and a job description to an LLM; get back a rewritten, targeted version
- **Job URL scraping** — paste a job posting URL and the app extracts the plain text automatically
- **Multiple LLM backends** — OpenAI, Anthropic, Google Gemini, or local Ollama; switch with one click
- **Session history** — every honing run is saved; browse, expand, and delete past sessions
- **Draft persistence** — the form auto-saves to localStorage so you never lose work on a page refresh
- **Dark / light / system theme** — persisted across sessions
- **Responsive layout** — desktop sidebar + mobile sheet drawer

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Ruby 3.3.6, Rails 8.1.2 (API-only) |
| Frontend | React 19, TypeScript, Vite 7 |
| Styling | Tailwind CSS v4, shadcn/ui (New York) |
| Database | PostgreSQL |
| LLM | ruby_llm gem (OpenAI, Anthropic, Ollama, Gemini) |
| Scraping | Nokogiri + HTTParty |
| Routing | React Router v7 |
| Server State | TanStack Query v5 |
| Backend Tests | RSpec, FactoryBot, WebMock, shoulda-matchers |
| Frontend Tests | Vitest, React Testing Library, MSW v2 |

---

## Prerequisites

- Ruby 3.3.6 (via [rbenv](https://github.com/rbenv/rbenv) or [asdf](https://asdf-vm.com/))
- Node.js 20+ and npm
- PostgreSQL 14+
- An API key for at least one supported LLM provider (or a running [Ollama](https://ollama.ai/) instance)

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/job-app-workflow.git
cd job-app-workflow
```

### 2. Install dependencies

```bash
# Ruby gems
bundle install

# JavaScript packages
cd client && npm install && cd ..
```

### 3. Configure environment variables

Copy the example env file and fill in any values you want to override:

```bash
cp .env.example .env   # if present, otherwise create .env manually
```

| Variable | Description | Required |
|----------|-------------|----------|
| `ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY` | 32-byte hex string | Optional for local dev (hardcoded fallback exists) |
| `ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY` | 32-byte hex string | Optional for local dev |
| `ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT` | 32-byte hex string | Optional for local dev |

> **Note:** Encryption keys have hardcoded development fallbacks. You only need to set these for production deployments.

### 4. Set up the database

```bash
bin/rails db:create db:migrate
```

> The database names are `tailor_ai_development` and `tailor_ai_test` (legacy name in `config/database.yml` — this is fine for local use and does not affect functionality).

### 5. Run the app

```bash
bin/dev
```

This starts both servers via Foreman:

| Server | URL |
|--------|-----|
| Rails API | http://localhost:3000 |
| Vite (React) | http://localhost:5173 |

Open **http://localhost:5173** in your browser.

---

## Usage

### 1. Add an LLM setting (required before honing)

Go to **Settings** in the sidebar. Click **Add Setting**, give it a name, choose your provider, enter your API key, and save. Click **Activate** to make it the active configuration.

For **Ollama**, set the provider to `ollama`, enter the model name (e.g. `llama3`), and set the base URL to `http://localhost:11434` — no API key required.

### 2. Hone a resume

On the **Hone Resume** page:

1. Paste your resume into the left panel
2. Choose **Paste Text** or **From URL** for the job description
   - **Paste Text**: paste the job description directly
   - **From URL**: enter the job posting URL and click **Fetch** — the app scrapes the text for you
3. Click **Hone Resume**
4. The honed resume appears on the right; use **Copy** to copy it to your clipboard

### 3. Review history

Every completed session is saved in **History**. Expand any card to see the original resume, job description, and honed result.

---

## Running Tests

```bash
# Backend (RSpec)
bundle exec rspec

# Frontend (Vitest)
cd client && npm test

# Run a specific spec file
bundle exec rspec spec/requests/api/v1/honing_sessions_spec.rb
cd client && npx vitest run src/pages/HonePage.test.tsx
```

---

## Project Structure

```
/                          # Rails API root
├── app/
│   ├── controllers/api/v1/  # Thin controllers — validate, call service, render JSON
│   ├── models/              # LlmSetting, HoningSession
│   └── services/            # JobScraperService, LlmService, ResumeHoneService
├── spec/                    # RSpec: request, model, service specs
└── client/                  # Vite + React frontend
    └── src/
        ├── pages/           # HonePage, HistoryPage, SettingsPage
        ├── components/      # Layout, ResultPanel, SessionCard, shadcn/ui primitives
        ├── hooks/           # TanStack Query wrappers (useHoneResume, useSettings, …)
        ├── lib/             # api.ts HTTP client, queryClient, utils
        └── types/           # TypeScript domain types
```

---

## Built With

This project was built with [Claude Code](https://claude.ai/code) using Claude Sonnet 4.6 as an AI pair-programming assistant — from initial scaffolding through test coverage and UI polish.

---

## License

MIT © 2026
