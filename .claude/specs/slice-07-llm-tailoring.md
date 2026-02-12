# Slice 07 — LLM Tailoring

## Description

Build the backend LLM integration: a service that wraps the `ruby_llm` gem, a resume tailoring service with prompt engineering, and a controller to create and retrieve tailoring sessions.

## Dependencies

- **slice-01** (Database & Models) — `TailoringSession` and `LlmSetting` models
- **slice-02** (Settings API) — `LlmSetting.instance` for reading config

## What It Builds

### LLM Service

`app/services/llm_service.rb`

Thin wrapper around the `ruby_llm` gem that configures the client from `LlmSetting.instance`.

```ruby
class LlmService
  def initialize(settings = LlmSetting.instance)
    @settings = settings
  end

  def chat(system_prompt:, user_prompt:)
    configure_provider!
    chat = RubyLLM.chat(model: @settings.model)
    chat.with_instructions(system_prompt)
    response = chat.ask(user_prompt)
    response.content
  end

  private

  def configure_provider!
    case @settings.provider
    when "openai"
      RubyLLM.configure { |c| c.openai_api_key = @settings.api_key }
    when "anthropic"
      RubyLLM.configure { |c| c.anthropic_api_key = @settings.api_key }
    when "gemini"
      RubyLLM.configure { |c| c.gemini_api_key = @settings.api_key }
    when "ollama"
      RubyLLM.configure do |c|
        c.openai_api_key = "ollama"
        c.openai_api_base = @settings.base_url || "http://localhost:11434"
      end
    end
  end
end
```

### Resume Tailor Service

`app/services/resume_tailor_service.rb`

Orchestrates the full tailoring workflow.

```ruby
class ResumeTailorService
  def initialize(session)
    @session = session
  end

  def call
    @session.update!(status: :processing)

    system_prompt = build_system_prompt
    user_prompt = build_user_prompt

    result = LlmService.new.chat(
      system_prompt: system_prompt,
      user_prompt: user_prompt
    )

    @session.update!(
      tailored_resume: result,
      status: :completed
    )

    @session
  rescue StandardError => e
    @session.update!(
      status: :failed,
      error_message: e.message
    )
    @session
  end

  private

  def build_system_prompt
    <<~PROMPT
      You are an expert resume writer and career coach. Your task is to tailor
      a resume to better match a specific job posting.

      Guidelines:
      - Preserve all factual information (dates, company names, education)
      - Rewrite bullet points to emphasize relevant skills and experience
      - Use keywords and phrases from the job description naturally
      - Maintain the original resume's format and structure
      - Do not fabricate experience or skills the candidate doesn't have
      - Keep the same general length as the original resume
      - Return ONLY the tailored resume text, no commentary
    PROMPT
  end

  def build_user_prompt
    <<~PROMPT
      ## Original Resume

      #{@session.original_resume}

      ## Job Description

      #{@session.job_description}

      ## Task

      Please tailor the resume above to better match the job description.
      Return only the tailored resume.
    PROMPT
  end
end
```

### Controller

`Api::V1::TailoringSessionsController`

#### `POST /api/v1/tailoring_sessions`

Creates a new session and kicks off the tailoring (synchronous for now).

**Request body:**
```json
{
  "tailoring_session": {
    "original_resume": "# John Doe\n...",
    "job_description": "We are looking for...",
    "job_url": "https://example.com/jobs/123"
  }
}
```

**Response 201:**
```json
{
  "id": 1,
  "original_resume": "# John Doe\n...",
  "job_description": "We are looking for...",
  "job_url": "https://example.com/jobs/123",
  "tailored_resume": "# John Doe\nSenior...",
  "provider": "openai",
  "model": "gpt-4o",
  "status": "completed",
  "error_message": null,
  "created_at": "2025-01-01T00:00:00Z"
}
```

**Response 422:** Validation errors.

#### `GET /api/v1/tailoring_sessions/:id`

Returns a single session.

**Response 200:** Same shape as the POST response.

**Response 404:** `{ "error": "Not found" }`

### Routes

```ruby
namespace :api do
  namespace :v1 do
    resources :tailoring_sessions, only: [:create, :show]
  end
end
```

## Tests

### Service Specs

#### `spec/services/llm_service_spec.rb`
- Configures OpenAI provider correctly
- Configures Anthropic provider correctly
- Configures Ollama provider with base URL
- Configures Gemini provider correctly
- Returns chat response content
- All tests stub `RubyLLM.chat` — no real API calls

#### `spec/services/resume_tailor_service_spec.rb`
- Transitions session from pending → processing → completed
- Saves tailored resume to session
- Sets status to failed on LLM error
- Saves error message on failure
- Stub `LlmService#chat`

### Request Specs

#### `spec/requests/api/v1/tailoring_sessions_spec.rb`
- `POST /api/v1/tailoring_sessions` creates session and returns result (stub `ResumeTailorService`)
- Returns 422 for missing resume
- Returns 422 for missing job description
- Sets provider and model from current settings
- `GET /api/v1/tailoring_sessions/:id` returns session
- `GET /api/v1/tailoring_sessions/:id` returns 404 for non-existent ID

## Acceptance Criteria

- [x] `LlmService` configures `ruby_llm` for all four providers
- [x] `ResumeTailorService` produces a tailored resume via the LLM
- [x] Session status transitions correctly (pending → processing → completed/failed)
- [x] POST endpoint creates and processes a session
- [x] GET endpoint returns a session by ID
- [x] Error handling captures and stores LLM failures
- [x] All specs pass with stubbed LLM calls
