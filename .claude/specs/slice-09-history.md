# Slice 09 — History

## Description

Build the history feature: a backend API for listing and deleting tailoring sessions, and a frontend History page with session cards, expandable detail, and delete with confirmation.

## Dependencies

- **slice-08** (Result Display) — Tailoring sessions are being created and completed

## What It Builds

### Controller Updates

`Api::V1::TailoringSessionsController` — add `index` and `destroy` actions.

#### `GET /api/v1/tailoring_sessions`

Returns all sessions, most recent first. Paginated (optional for v1, but structure response for it).

**Query params:**
- `page` (default: 1)
- `per_page` (default: 20)

**Response 200:**
```json
{
  "tailoring_sessions": [
    {
      "id": 3,
      "original_resume": "# John Doe\n...",
      "job_description": "We are looking for...",
      "job_url": "https://example.com/jobs/123",
      "tailored_resume": "# John Doe\nSenior...",
      "provider": "openai",
      "model": "gpt-4o",
      "status": "completed",
      "error_message": null,
      "created_at": "2025-01-01T12:00:00Z"
    }
  ],
  "meta": {
    "total": 15,
    "page": 1,
    "per_page": 20
  }
}
```

#### `DELETE /api/v1/tailoring_sessions/:id`

Deletes a session.

**Response 204:** No content.

**Response 404:** `{ "error": "Not found" }`

### Routes Update

```ruby
resources :tailoring_sessions, only: [:create, :show, :index, :destroy]
```

### History Page

`client/src/pages/HistoryPage.tsx`

Replace the placeholder with the full history UI.

#### Layout

- Page heading "History" with session count badge
- List of session cards, most recent first
- Empty state: illustration + "No tailoring sessions yet" message with link to Tailor page

#### Session Card

`client/src/components/SessionCard.tsx`

Each card shows:
- **Date**: formatted `created_at` (e.g., "Jan 15, 2025 at 3:42 PM")
- **Status badge**: colored by status (green=completed, red=failed, yellow=processing)
- **Preview**: first 100 characters of `job_description`, truncated with "..."
- **Provider/Model**: small text (e.g., "OpenAI / gpt-4o")
- **Expand button**: toggles detail view

#### Expanded Detail

When a card is expanded, show:
- Full `job_description` (collapsible)
- Full `tailored_resume` in a styled block
- **Copy** button for the tailored resume
- **Delete** button (red, with icon)

#### Delete Flow

- Click delete → opens shadcn `<Dialog>` confirmation
- Dialog: "Delete this session? This action cannot be undone."
- Confirm → `DELETE /api/v1/tailoring_sessions/:id`
- On success: remove card from list with animation, show toast "Session deleted"
- On error: toast "Failed to delete session"

### TanStack Query Hooks

`client/src/hooks/useHistory.ts`

```typescript
export function useHistory(page = 1) {
  return useQuery({
    queryKey: ["tailoring_sessions", page],
    queryFn: () => api.get<HistoryResponse>(`/tailoring_sessions?page=${page}`),
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/tailoring_sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tailoring_sessions"] });
    },
  });
}
```

### Type Definitions

Add to `client/src/types/tailor.ts`:

```typescript
export interface HistoryResponse {
  tailoring_sessions: TailoringSession[];
  meta: {
    total: number;
    page: number;
    per_page: number;
  };
}
```

## Tests

### Backend

#### `spec/requests/api/v1/tailoring_sessions_spec.rb` (additions)
- `GET /api/v1/tailoring_sessions` returns paginated list
- Returns sessions in descending `created_at` order
- Respects `page` and `per_page` params
- Returns empty array when no sessions
- `DELETE /api/v1/tailoring_sessions/:id` deletes session and returns 204
- DELETE returns 404 for non-existent session

### Frontend

#### `HistoryPage.test.tsx`
- Renders loading skeleton initially
- Shows empty state when no sessions
- Renders session cards for each session
- Cards show date, status badge, preview, provider/model
- Expanding a card reveals full details
- Copy button works on expanded view
- Delete button opens confirmation dialog
- Confirming delete calls mutation and removes card
- Canceling delete closes dialog without action

#### `SessionCard.test.tsx`
- Renders date, status badge, preview text
- Truncates long job descriptions
- Expand toggle shows/hides detail
- Status badge colors: green (completed), red (failed), yellow (processing)

## Acceptance Criteria

- [x] History page lists all sessions, newest first
- [x] Empty state shown when no sessions exist
- [x] Session cards display key info with truncated preview
- [x] Expanding a card shows full details + tailored resume
- [x] Copy works on the expanded tailored resume
- [x] Delete flow includes confirmation dialog
- [x] Deletion removes the card and shows toast
- [x] All backend and frontend tests pass
