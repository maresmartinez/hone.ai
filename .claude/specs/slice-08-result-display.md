# Slice 08 — Result Display

## Description

Wire the "Tailor Resume" button to the backend, show a loading state during processing, and display the tailored result in a panel with copy-to-clipboard and error/retry functionality.

## Dependencies

- **slice-06** (Tailor Form) — TailorPage with form inputs and submit button
- **slice-07** (LLM Tailoring) — `POST /api/v1/tailoring_sessions` endpoint

## What It Builds

### Tailor Page Updates

Extend `client/src/pages/TailorPage.tsx` to handle submission and results.

#### Submission Flow

1. User clicks "Tailor Resume"
2. Button shows loading spinner and text changes to "Tailoring..."
3. Both textareas become read-only during processing
4. `POST /api/v1/tailoring_sessions` is called with form data
5. On success → show result panel
6. On error → show error state with retry option

#### Result Panel

`client/src/components/ResultPanel.tsx`

Appears below the form (or replaces the form on mobile) after successful tailoring.

- Header: "Tailored Resume" with a badge showing the provider/model used
- Body: the `tailored_resume` text in a styled, scrollable container
- Footer actions:
  - **Copy to Clipboard** button — copies text, shows "Copied!" feedback for 2 seconds
  - **New Tailoring** button — clears the result and resets the form
- Subtle entrance animation (fade-in + slide-up)

#### Error State

`client/src/components/ErrorState.tsx`

Shown when the tailoring request fails.

- Error icon
- Error message from the API
- "Retry" button that re-submits with the same data
- "Edit & Retry" button that dismisses the error and lets user modify inputs

#### Loading State

While waiting for the response:
- Skeleton loader in the result area
- Pulsing animation
- "This may take 15–30 seconds" helper text

### TanStack Query Hook

`client/src/hooks/useTailorResume.ts`

```typescript
export function useTailorResume() {
  return useMutation({
    mutationFn: (data: {
      original_resume: string;
      job_description: string;
      job_url?: string;
    }) => api.post<TailoringSession>("/tailoring_sessions", {
      tailoring_session: data,
    }),
  });
}
```

### Type Definitions

Add to `client/src/types/tailor.ts`:

```typescript
export interface TailoringSession {
  id: number;
  original_resume: string;
  job_description: string;
  job_url: string | null;
  tailored_resume: string | null;
  provider: string;
  model: string;
  status: "pending" | "processing" | "completed" | "failed";
  error_message: string | null;
  created_at: string;
}
```

## Tests

### Frontend Tests

#### `ResultPanel.test.tsx`
- Renders tailored resume text
- Shows provider/model badge
- Copy button copies text to clipboard (mock `navigator.clipboard`)
- Shows "Copied!" feedback after click
- "New Tailoring" button calls reset handler

#### `ErrorState.test.tsx`
- Renders error message
- "Retry" button calls retry handler
- "Edit & Retry" button calls edit handler

#### `TailorPage.test.tsx` (additions)
- Submitting form calls `useTailorResume` mutation
- Shows loading skeleton during mutation
- Shows result panel on success
- Shows error state on failure
- Retry re-submits the same data
- "New Tailoring" clears results and form

## Acceptance Criteria

- [x] "Tailor Resume" button submits to the API
- [x] Loading state shows skeleton + helper text
- [x] Result panel displays tailored resume on success
- [x] Copy-to-clipboard works with visual feedback
- [x] Error state displays with retry options
- [x] "New Tailoring" resets the entire form
- [x] Form is read-only during processing
- [x] All frontend tests pass
