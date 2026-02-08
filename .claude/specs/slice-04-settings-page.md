# Slice 04 — Settings Page

## Description

Build the Settings page UI that lets users configure their LLM provider, model, API key, and temperature. Uses TanStack Query for data fetching and mutation, with toast notifications for feedback.

## Dependencies

- **slice-02** (Settings API) — `GET /api/v1/settings`, `PATCH /api/v1/settings`
- **slice-03** (App Shell) — Layout, routing, shadcn/ui components, API client

## What It Builds

### Settings Page

`client/src/pages/SettingsPage.tsx`

Replace the placeholder with a full settings form.

#### Form Fields

| Field | Component | Notes |
|-------|-----------|-------|
| Provider | `<Select>` | Options: OpenAI, Anthropic, Ollama, Gemini |
| Model | `<Input>` | Free text — user types model name |
| API Key | `<Input type="password">` | Show/hide toggle button. Displays masked value from API. Only sends to API if user actually changes it |
| Base URL | `<Input>` | Only shown when provider is `ollama`. Placeholder: `http://localhost:11434` |
| Temperature | `<Input type="number">` | Step 0.1, min 0, max 2. Also show a descriptive label ("Conservative" at 0, "Creative" at 2) |

#### Behavior

- On mount, fetch settings via `GET /api/v1/settings`
- Show skeleton loaders while fetching
- Form is pre-populated with current values
- "Save" button submits via `PATCH /api/v1/settings`
- On success: toast "Settings saved" with green check
- On validation error (422): show inline errors below the relevant fields
- On network error: toast "Failed to save settings" with retry suggestion
- API key field: if the user hasn't modified the field, don't include `api_key` in the PATCH payload (avoid overwriting with the masked value)

### TanStack Query Hooks

`client/src/hooks/useSettings.ts`

```typescript
export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<Settings>("/settings"),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Settings>) =>
      api.patch<Settings>("/settings", { setting: data }),
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
    },
  });
}
```

### Type Definitions

`client/src/types/settings.ts`

```typescript
export interface Settings {
  provider: "openai" | "anthropic" | "ollama" | "gemini";
  model: string;
  api_key: string | null;
  base_url: string | null;
  temperature: number;
}
```

## Tests

### Frontend Tests

#### `SettingsPage.test.tsx`
- Renders loading skeleton initially
- Displays settings form after data loads (mock `useSettings`)
- Provider select shows all four options
- Base URL field appears only when provider is "ollama"
- Base URL field hides for other providers
- Submit calls `useUpdateSettings` mutation with form data
- Does not send `api_key` if user hasn't modified the field
- Shows success toast on save
- Shows inline validation errors on 422 response
- Shows error toast on network failure

## Acceptance Criteria

- [ ] Settings page loads and displays current settings
- [ ] Provider dropdown works with all four options
- [ ] Base URL field conditionally renders for Ollama
- [ ] Temperature input validates range 0–2
- [ ] API key is not sent back to server unless explicitly changed
- [ ] Success/error toasts display appropriately
- [ ] Inline validation errors shown on 422
- [ ] All frontend tests pass
