# Tailor AI — Spec Overview

A local web application that tailors resumes for specific job postings using LLMs.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | Ruby 3.3, Rails 7.2 (API-only) |
| Database | PostgreSQL |
| LLM Integration | ruby_llm gem (OpenAI, Anthropic, Ollama, Gemini) |
| Scraping | Nokogiri + HTTParty |
| Routing | React Router v7 |
| Data Fetching | TanStack Query |
| Testing | RSpec (backend), Vitest + React Testing Library (frontend) |
| Package Manager | npm |

## Dev Architecture

- Vite dev server on `localhost:5173`
- Rails API server on `localhost:3000`
- Vite proxies `/api` requests to Rails
- `bin/dev` starts both servers via Foreman

## Spec Slices

| # | Slice | Description |
|---|-------|-------------|
| 00 | [Project Setup](slice-00-project-setup.md) | Rails + Vite scaffolding, tooling, dev scripts |
| 01 | [Database & Models](slice-01-database-models.md) | Migrations, models, validations, factories |
| 02 | [Settings API](slice-02-settings-api.md) | LLM settings CRUD endpoint |
| 03 | [App Shell](slice-03-app-shell.md) | Layout, routing, sidebar, dark mode |
| 04 | [Settings Page](slice-04-settings-page.md) | Settings form UI with TanStack Query |
| 05 | [Job Scraper](slice-05-job-scraper.md) | Service + API to scrape job posting URLs |
| 06 | [Tailor Form](slice-06-tailor-form.md) | Resume + job description input page |
| 07 | [LLM Tailoring](slice-07-llm-tailoring.md) | LLM service, prompt engineering, session API |
| 08 | [Result Display](slice-08-result-display.md) | Tailored resume output, copy, error handling |
| 09 | [History](slice-09-history.md) | Session history list, detail, delete |
| 10 | [UI Polish](slice-10-ui-polish.md) | Responsive, accessibility, micro-interactions |
| 11 | [Hardening](slice-11-hardening.md) | Error handling, persistence, integration tests |

## Dependency Graph

```
slice-00  (Project Setup)
  ├── slice-01  (Database & Models)
  │     ├── slice-02  (Settings API)
  │     │     └── slice-04  (Settings Page)  ← also depends on slice-03
  │     ├── slice-05  (Job Scraper)
  │     │     └── slice-06  (Tailor Form)  ← also depends on slice-03
  │     └── slice-07  (LLM Tailoring)  ← also depends on slice-02
  │           └── slice-08  (Result Display)  ← also depends on slice-06
  │                 └── slice-09  (History)
  ├── slice-03  (App Shell)
  │     ├── slice-04  (Settings Page)
  │     └── slice-06  (Tailor Form)
  └── slice-10  (UI Polish)  ← after slice-09
        └── slice-11  (Hardening)  ← after slice-10
```

## Recommended Implementation Order

[x] **slice-00** — Project Setup
[x] **slice-01** — Database & Models
[] **slice-02** + **slice-03** — Settings API + App Shell (parallel)
[] **slice-04** + **slice-05** — Settings Page + Job Scraper (parallel)
[] **slice-06** — Tailor Form
[] **slice-07** — LLM Tailoring
[] **slice-08** — Result Display
[] **slice-09** — History
[] **slice-10** — UI Polish
[] **slice-11** — Hardening
