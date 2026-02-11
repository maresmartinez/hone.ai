# Slice 03 — App Shell

## Description

Build the frontend application shell: layout with sidebar navigation, React Router routes, shadcn/ui base components, dark mode toggle, and the API client wrapper. This creates the navigable skeleton that all feature pages plug into.

## Dependencies

- **slice-00** (Project Setup) — Vite, React, Tailwind, shadcn/ui, React Router configured

## What It Builds

### Layout

`client/src/components/Layout.tsx`

- Sidebar on the left (fixed width ~240px on desktop)
- Main content area takes remaining width
- Sidebar collapses to a hamburger menu on mobile (`md:` breakpoint)
- App title "Tailor AI" at top of sidebar
- Navigation links:
  - **Tailor** (`/`) — FileText icon
  - **History** (`/history`) — Clock icon
  - **Settings** (`/settings`) — Settings icon
- Active link is visually highlighted
- Dark mode toggle button at bottom of sidebar

### React Router Setup

`client/src/router.tsx`

```tsx
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <TailorPage /> },
      { path: "/history", element: <HistoryPage /> },
      { path: "/settings", element: <SettingsPage /> },
    ],
  },
]);
```

Placeholder pages for now — each renders a heading with the page name.

### Pages (Placeholders)

- `client/src/pages/TailorPage.tsx` — `<h1>Tailor</h1>`
- `client/src/pages/HistoryPage.tsx` — `<h1>History</h1>`
- `client/src/pages/SettingsPage.tsx` — `<h1>Settings</h1>`

### shadcn/ui Components to Install

- `button`
- `card`
- `input`
- `label`
- `select`
- `textarea`
- `toast` (+ `toaster` + `use-toast` hook)
- `tabs`
- `dialog`
- `separator`
- `badge`
- `skeleton`

### API Client

`client/src/lib/api.ts`

```typescript
const API_BASE = "/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(response.status, error);
  }

  return response.json();
}

export class ApiError extends Error {
  constructor(public status: number, public data: Record<string, unknown>) {
    super(`API error ${status}`);
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
```

### Dark Mode

- Use Tailwind's `class` dark mode strategy
- `ThemeProvider` context that reads/writes `localStorage` key `"theme"`
- Toggle button in sidebar switches between light/dark/system
- Apply `dark` class to `<html>` element

### TanStack Query Setup

`client/src/main.tsx` — wrap app in `QueryClientProvider` with sensible defaults:
- `staleTime: 30_000`
- `retry: 1`

## Tests

### Frontend Tests

- `Layout.test.tsx` — renders sidebar with all nav links
- `Layout.test.tsx` — active link is highlighted for current route
- `Layout.test.tsx` — dark mode toggle changes theme class
- `App.test.tsx` — all routes render their placeholder pages
- `api.test.ts` — `ApiError` includes status and data
- `api.test.ts` — `api.get` calls fetch with correct URL and headers

## Acceptance Criteria

- [x] Sidebar renders with Tailor, History, and Settings links
- [x] Clicking nav links navigates to the correct page
- [x] Active link is visually distinguished
- [x] Dark mode toggle works and persists preference
- [x] Mobile hamburger menu works at `md:` breakpoint
- [x] TanStack Query provider wraps the app
- [x] API client utility is functional
- [x] All frontend tests pass
