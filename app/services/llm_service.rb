class LlmService
  def initialize(settings = LlmSetting.active_setting)
    @settings = settings
    raise "No active LLM setting configured" unless @settings
  end

  def chat(system_prompt:, user_prompt:)
    configure_provider!
    chat = RubyLLM.chat(model: @settings.model, provider: provider_sym)
    chat.with_temperature(@settings.temperature)
    chat.with_max_tokens(@settings.max_tokens) if @settings.max_tokens.present?
    chat.with_instructions(system_prompt)
    response = chat.ask(user_prompt)
    response.content
  end

  private

  def configure_provider!
    settings = @settings

    case settings.provider
    when "openai"
      RubyLLM.configure { |c| c.openai_api_key = settings.api_key }
    when "anthropic"
      RubyLLM.configure { |c| c.anthropic_api_key = settings.api_key }
    when "gemini"
      RubyLLM.configure { |c| c.gemini_api_key = settings.api_key }
    when "ollama"
      base = settings.base_url.presence || "http://localhost:11434"
      uri = URI.parse(base)
      uri.path = "/v1"
      RubyLLM.configure { |c| c.ollama_api_base = uri.to_s }
    end
  end

  def provider_sym
    @settings.provider.to_sym
  end
end
