# Slice 11 — Hardening

## Description

Final hardening slice: global error handling, input validation, localStorage form persistence, unsaved changes warnings, and integration tests with MSW (Mock Service Worker).

## Dependencies

- **slice-10** (UI Polish) — all features built and polished

## What It Builds

### Global Error Handling (Frontend)

`client/src/components/ErrorBoundary.tsx`

- React Error Boundary wrapping the app
- Catches render errors and shows a friendly fallback UI
- Fallback includes: error message, "Reload" button, "Go Home" link
- Logs errors to console (structured format for debugging)

`client/src/lib/queryClient.ts`

- Global `onError` handler for TanStack Query
- Network errors → toast "Network error — check your connection"
- 500 errors → toast "Something went wrong. Please try again."
- 401/403 → should not happen in this app, but toast a generic message

### Input Validation (Frontend)

- Resume textarea: warn if < 50 characters ("Resume seems too short")
- Job description: warn if < 50 characters ("Job description seems too short")
- URL field: basic URL format validation before fetch
- Settings temperature: prevent typing values outside 0–2
- All validation is client-side warnings, not blocking (user can still submit)

### localStorage Form Persistence

`client/src/hooks/usePersistedForm.ts`

- Save the tailor form state (resume text, job description, active tab, URL) to `localStorage` key `"tailor-form-draft"`
- Debounce saves (500ms)
- Restore on page mount
- Clear on successful submission
- Show a subtle "Draft restored" toast when restoring saved content

### beforeunload Warning

- If the tailor form has unsaved content (text in fields but no submission), warn before leaving
- Uses `window.beforeunload` event
- Also warn on React Router navigation via a `useBlocker` hook
- Don't warn if the form is empty or if a tailoring was just completed

### Integration Tests with MSW

Set up Mock Service Worker for comprehensive frontend integration tests.

`client/src/mocks/handlers.ts`

MSW handlers for all API endpoints:
- `GET /api/v1/health` → `{ status: "ok" }`
- `GET /api/v1/settings` → mock settings response
- `PATCH /api/v1/settings` → echo back with updates
- `POST /api/v1/job_scraper` → mock scraped text
- `POST /api/v1/tailoring_sessions` → mock completed session
- `GET /api/v1/tailoring_sessions` → mock history list
- `GET /api/v1/tailoring_sessions/:id` → mock session detail
- `DELETE /api/v1/tailoring_sessions/:id` → 204

`client/src/mocks/server.ts`

MSW setup for Vitest (using `setupServer`).

#### Integration Test Files

`client/src/__tests__/integration/settings-flow.test.tsx`
- Load settings page → see form populated → change provider → save → see toast

`client/src/__tests__/integration/tailor-flow.test.tsx`
- Paste resume → paste job description → click Tailor → see loading → see result → copy result

`client/src/__tests__/integration/scrape-and-tailor-flow.test.tsx`
- Paste resume → enter URL → click Fetch → see job description populated → click Tailor → see result

`client/src/__tests__/integration/history-flow.test.tsx`
- Load history → see sessions → expand one → copy resume → delete another → confirm → see it removed

`client/src/__tests__/integration/draft-persistence.test.tsx`
- Type in form → reload (simulate) → see draft restored → submit → draft cleared

### Backend Hardening

#### Global Error Handler

`app/controllers/concerns/error_handling.rb`

```ruby
module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from ActiveRecord::RecordNotFound do |e|
      render json: { error: "Not found" }, status: :not_found
    end

    rescue_from ActionController::ParameterMissing do |e|
      render json: { error: e.message }, status: :bad_request
    end

    rescue_from StandardError do |e|
      Rails.logger.error("Unhandled error: #{e.message}\n#{e.backtrace&.first(5)&.join("\n")}")
      render json: { error: "Internal server error" }, status: :internal_server_error
    end
  end
end
```

Include in `ApplicationController`.

#### Input Sanitization

- Strip leading/trailing whitespace from resume and job description before saving
- Sanitize HTML from text inputs (prevent stored XSS even though it's a local app)
- Validate URL format in `JobScraperService` more strictly

## Tests

### Frontend Integration Tests
- Settings flow: load → edit → save → verify
- Tailor flow: input → submit → loading → result → copy
- Scrape-and-tailor flow: URL fetch → tailor → result
- History flow: list → expand → copy → delete → confirm
- Draft persistence: type → "reload" → verify restored → submit → verify cleared

### Backend Tests
- `spec/requests/error_handling_spec.rb`
  - Returns 404 JSON for RecordNotFound
  - Returns 400 JSON for ParameterMissing
  - Returns 500 JSON for unexpected errors (in production-like config)

## Acceptance Criteria

- [ ] Error boundary catches and displays render errors gracefully
- [ ] Global query error handler shows appropriate toasts
- [ ] Input validation warnings show for short content
- [ ] Form state persists in localStorage across page reloads
- [ ] "Draft restored" toast shows when draft is loaded
- [ ] beforeunload warning prevents accidental navigation
- [ ] MSW handlers mock all API endpoints
- [ ] All integration tests pass end-to-end
- [ ] Backend global error handler returns structured JSON for all error types
- [ ] Input sanitization strips whitespace and HTML
- [ ] All backend and frontend tests pass
