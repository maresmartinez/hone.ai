# Slice 06 — Tailor Form

## Description

Build the main Tailor page with a resume input textarea, a tabbed job description input (paste text or enter URL to scrape), and a "Tailor Resume" submit button. This is the primary interaction page but does not yet wire up the LLM call (that's slice-08).

## Dependencies

- **slice-03** (App Shell) — Layout, routing, API client
- **slice-05** (Job Scraper) — `POST /api/v1/job_scraper` endpoint

## What It Builds

### Tailor Page

`client/src/pages/TailorPage.tsx`

Replace the placeholder with the full tailor form.

#### Layout

Two-column layout on desktop (`lg:` breakpoint), stacked on mobile:

- **Left column**: Resume input
- **Right column**: Job description input (tabbed)

#### Resume Input

- `<Textarea>` with label "Your Resume"
- Placeholder text: "Paste your resume here..."
- Full height of the column (min-height ~300px)
- Character count shown below

#### Job Description Input (Tabbed)

Uses shadcn `<Tabs>` component:

**Tab 1: "Paste"**
- `<Textarea>` with label "Job Description"
- Placeholder: "Paste the job description here..."
- Same height as resume textarea

**Tab 2: "From URL"**
- `<Input>` with label "Job Posting URL"
- Placeholder: "https://example.com/jobs/..."
- "Fetch" button next to the input
- Clicking "Fetch":
  - Shows loading spinner on button
  - Calls `POST /api/v1/job_scraper` with the URL
  - On success: switches to "Paste" tab and fills the textarea with the scraped text
  - On error: shows toast with the error message
- Below the URL input, show a text preview area (read-only) that shows fetched content

#### Submit Button

- "Tailor Resume" button spanning the full width below both columns
- Disabled until both resume and job description have content
- For now, clicking it does nothing (wired up in slice-08)

### TanStack Query Hook

`client/src/hooks/useJobScraper.ts`

```typescript
export function useJobScraper() {
  return useMutation({
    mutationFn: (url: string) =>
      api.post<{ text: string }>("/job_scraper", { url }),
  });
}
```

### Type Definitions

`client/src/types/tailor.ts`

```typescript
export interface TailorFormData {
  resume: string;
  jobDescription: string;
  jobUrl?: string;
}

export interface ScrapeResult {
  text: string;
}
```

## Tests

### Frontend Tests

#### `TailorPage.test.tsx`
- Renders resume textarea and job description tabs
- "Paste" tab shows textarea
- "From URL" tab shows URL input and fetch button
- "Tailor Resume" button is disabled when fields are empty
- "Tailor Resume" button is enabled when both fields have content
- Fetch button calls scraper mutation with URL
- Successful fetch fills the job description textarea and switches to Paste tab
- Failed fetch shows error toast
- Character count updates as user types in resume field

## Acceptance Criteria

- [x] Two-column layout on desktop, stacked on mobile
- [x] Resume textarea accepts and displays text input
- [x] Tabs switch between Paste and From URL
- [x] URL fetch calls the job scraper API
- [x] Successful scrape populates the job description textarea
- [x] Fetch errors display as toasts
- [x] Submit button disabled until both fields populated
- [x] All frontend tests pass
