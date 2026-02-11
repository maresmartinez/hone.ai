# Slice 02 — Settings API

## Description

Build the singleton settings API endpoint so the frontend can read and update LLM configuration. The API key is masked in responses for security.

## Dependencies

- **slice-01** (Database & Models) — `LlmSetting` model and migration

## What It Builds

### Controller

`Api::V1::SettingsController`

#### `GET /api/v1/settings`

Returns the current LLM settings with the API key masked.

**Response 200:**
```json
{
  "provider": "openai",
  "model": "gpt-4o",
  "api_key": "sk-***key-123",
  "base_url": null,
  "temperature": 0.7
}
```

**API key masking logic:** Show first 3 and last 6 characters, replace middle with `***`. If the key is shorter than 12 characters, show only `***`. If no key is set, return `null`.

#### `PATCH /api/v1/settings`

Updates the singleton settings row. Only provided fields are updated. If `api_key` is sent as an empty string or `null`, it is cleared.

**Request body:**
```json
{
  "setting": {
    "provider": "anthropic",
    "model": "claude-sonnet-4-5-20250929",
    "api_key": "sk-ant-new-key",
    "base_url": null,
    "temperature": 0.5
  }
}
```

**Response 200:** Same shape as GET (with masked key).

**Response 422:** Validation errors.
```json
{
  "errors": {
    "temperature": ["must be less than or equal to 2.0"]
  }
}
```

### Routes

```ruby
namespace :api do
  namespace :v1 do
    resource :settings, only: [:show, :update]
  end
end
```

Note: `resource` (singular) since this is a singleton — no `:id` in the URL.

### Serialization

Use a plain method or a simple serializer in the controller — no need for a gem. A private `serialize_setting` method that returns the hash with masked key.

## Tests

### Request Specs

#### `spec/requests/api/v1/settings_spec.rb`

- `GET /api/v1/settings`
  - Returns 200 with setting attributes
  - Masks the API key (shows first 3 + `***` + last 6)
  - Returns `null` for api_key when none is set
  - Creates default settings if none exist
- `PATCH /api/v1/settings`
  - Updates provider and model
  - Updates API key (verify masked value in response, encrypted in DB)
  - Clears API key when sent as empty string
  - Updates temperature
  - Returns 422 for invalid temperature
  - Returns 422 for invalid provider
  - Ignores unknown params (strong parameters)

## Acceptance Criteria

- [x] `GET /api/v1/settings` returns the singleton with masked key
- [x] `PATCH /api/v1/settings` updates and returns the updated record
- [x] API key is never returned in plaintext
- [x] Validation errors return 422 with error details
- [x] All request specs pass
