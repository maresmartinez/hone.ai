# Slice 01 — Database & Models

## Description

Create the database schema and ActiveRecord models for the two core tables: `llm_settings` (singleton config row) and `tailoring_sessions` (one per tailoring request). Includes migrations, validations, enums, factories, and model specs.

## Dependencies

- **slice-00** (Project Setup) — Rails app, PostgreSQL, RSpec configured

## What It Builds

### Migrations

#### `create_llm_settings`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | bigint | PK |
| `provider` | string | not null, default: `"openai"` |
| `model` | string | not null, default: `"gpt-4o"` |
| `api_key_ciphertext` | text | (encrypted via ActiveRecord Encryption) |
| `base_url` | string | nullable (for Ollama custom endpoints) |
| `temperature` | float | not null, default: `0.7` |
| `created_at` | datetime | |
| `updated_at` | datetime | |

#### `create_tailoring_sessions`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | bigint | PK |
| `original_resume` | text | not null |
| `job_description` | text | not null |
| `job_url` | string | nullable |
| `tailored_resume` | text | nullable |
| `provider` | string | not null |
| `model` | string | not null |
| `status` | integer | not null, default: `0` (enum) |
| `error_message` | text | nullable |
| `created_at` | datetime | |
| `updated_at` | datetime | |

### Models

#### `LlmSetting`

- ActiveRecord Encryption for `api_key` (attribute: `api_key`, column: `api_key_ciphertext`)
- Validations:
  - `provider` — presence, inclusion in `%w[openai anthropic ollama gemini]`
  - `model` — presence
  - `temperature` — numericality, `0.0..2.0`
  - `base_url` — format (URL) if present
- Class method: `LlmSetting.instance` — returns the singleton row, creates with defaults if none exists
- Prevent creation of a second row (custom validation or `before_create` guard)

#### `TailoringSession`

- Enum: `status: { pending: 0, processing: 1, completed: 2, failed: 3 }`
- Validations:
  - `original_resume` — presence
  - `job_description` — presence
  - `provider` — presence
  - `model` — presence
- Scope: `recent` — ordered by `created_at DESC`
- Scope: `completed` — where status is completed

### Factories (FactoryBot)

```ruby
# spec/factories/llm_settings.rb
factory :llm_setting do
  provider { "openai" }
  model { "gpt-4o" }
  api_key { "sk-test-key-123" }
  temperature { 0.7 }
end

# spec/factories/tailoring_sessions.rb
factory :tailoring_session do
  original_resume { "# John Doe\nSoftware Engineer..." }
  job_description { "We are looking for a senior developer..." }
  provider { "openai" }
  model { "gpt-4o" }
  status { :pending }

  trait :completed do
    status { :completed }
    tailored_resume { "# John Doe\nSenior Software Engineer..." }
  end

  trait :failed do
    status { :failed }
    error_message { "API rate limit exceeded" }
  end
end
```

## Tests

### Model Specs

#### `spec/models/llm_setting_spec.rb`
- Valid with default factory
- Invalid without provider
- Invalid with unsupported provider
- Invalid with temperature out of range
- `.instance` returns existing row
- `.instance` creates default row when none exists
- Prevents creation of a second row
- Encrypts `api_key` at rest

#### `spec/models/tailoring_session_spec.rb`
- Valid with default factory
- Invalid without `original_resume`
- Invalid without `job_description`
- Enum values map correctly
- `recent` scope orders by `created_at DESC`
- `completed` scope filters correctly

## Acceptance Criteria

- [ ] Migrations run without error (`rails db:migrate`)
- [ ] `LlmSetting.instance` returns a singleton record
- [ ] `api_key` is encrypted at rest in the database
- [ ] `TailoringSession` enum and scopes work correctly
- [ ] All model specs pass
- [ ] Factories produce valid records
