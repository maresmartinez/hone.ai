# Slice 05 — Job Scraper

## Description

Build a backend service and API endpoint that scrapes a job posting URL and extracts the clean text content. Used by the tailor form to auto-fill the job description from a URL.

## Dependencies

- **slice-01** (Database & Models) — Rails app with models in place

## What It Builds

### Service

`app/services/job_scraper_service.rb`

```ruby
class JobScraperService
  Result = Data.define(:success?, :text, :error)

  def call(url)
    # 1. Validate URL format
    # 2. Fetch HTML via HTTParty (timeout: 10s, follow redirects: 3 max)
    # 3. Parse with Nokogiri
    # 4. Extract main content (remove script, style, nav, header, footer tags)
    # 5. Clean whitespace, decode HTML entities
    # 6. Return Result
  end
end
```

#### Content Extraction Strategy

1. Remove `<script>`, `<style>`, `<nav>`, `<header>`, `<footer>`, `<aside>` tags entirely
2. Look for a `<main>` or `<article>` tag — if found, use only that content
3. Fall back to `<body>` content if no semantic container found
4. Strip all HTML tags, collapse whitespace, decode entities
5. Truncate to 15,000 characters (job posts shouldn't be longer)

#### Error Handling

- Invalid URL format → `Result.new(success?: false, text: nil, error: "Invalid URL")`
- HTTP error (non-2xx) → `Result.new(success?: false, text: nil, error: "Failed to fetch: HTTP {status}")`
- Timeout → `Result.new(success?: false, text: nil, error: "Request timed out")`
- Parse error → `Result.new(success?: false, text: nil, error: "Failed to parse page content")`
- Empty content after cleaning → `Result.new(success?: false, text: nil, error: "No content found on page")`

### Controller

`Api::V1::JobScraperController`

#### `POST /api/v1/job_scraper`

**Request body:**
```json
{
  "url": "https://example.com/jobs/senior-engineer"
}
```

**Response 200:**
```json
{
  "text": "Senior Software Engineer\n\nWe are looking for..."
}
```

**Response 422:**
```json
{
  "error": "Invalid URL"
}
```

### Routes

```ruby
namespace :api do
  namespace :v1 do
    post "job_scraper", to: "job_scraper#create"
  end
end
```

## Tests

### Service Specs

#### `spec/services/job_scraper_service_spec.rb`

All HTTP calls stubbed with WebMock.

- Extracts text from a simple HTML page
- Prefers `<main>` content over full body
- Prefers `<article>` content over full body
- Removes script and style tags
- Removes nav, header, footer, aside tags
- Collapses whitespace
- Truncates content over 15,000 characters
- Returns error for invalid URL format
- Returns error for HTTP 404
- Returns error for HTTP 500
- Returns error for timeout (stub `HTTParty` to raise `Net::OpenTimeout`)
- Returns error for empty content after cleaning

### Request Specs

#### `spec/requests/api/v1/job_scraper_spec.rb`

- `POST /api/v1/job_scraper` with valid URL returns 200 with text (stub service)
- Returns 422 for invalid URL
- Returns 422 when service returns an error

## Acceptance Criteria

- [x] Service extracts clean text from HTML pages
- [x] Semantic tag extraction (`<main>`, `<article>`) preferred
- [x] Script/style/nav/header/footer stripped
- [x] Error cases return structured error messages
- [x] API endpoint returns scraped text or error
- [x] All specs pass with WebMock (no real HTTP calls)
