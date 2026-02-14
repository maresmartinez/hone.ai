require "rails_helper"

RSpec.describe LlmService do
  let(:settings) { build(:llm_setting) }
  let(:mock_response) { double("Response", content: "Tailored resume content") }
  let(:mock_chat) { double("Chat", with_instructions: nil, ask: mock_response, with_temperature: nil, with_max_tokens: nil) }

  before do
    allow(RubyLLM).to receive(:chat).and_return(mock_chat)
    allow(mock_chat).to receive(:with_instructions).and_return(mock_chat)
    allow(mock_chat).to receive(:with_temperature).and_return(mock_chat)
    allow(mock_chat).to receive(:with_max_tokens).and_return(mock_chat)
  end

  describe "default settings" do
    it "raises error when no active setting exists" do
      expect { described_class.new }.to raise_error(RuntimeError, "No active LLM setting configured")
    end
  end

  describe "#chat" do
    it "returns the response content" do
      service = described_class.new(settings)

      result = service.chat(system_prompt: "You are helpful.", user_prompt: "Hello")

      expect(result).to eq("Tailored resume content")
    end

    it "configures the chat with system prompt and sends user prompt" do
      service = described_class.new(settings)

      service.chat(system_prompt: "Be an expert.", user_prompt: "Tailor this.")

      expect(mock_chat).to have_received(:with_instructions).with("Be an expert.")
      expect(mock_chat).to have_received(:ask).with("Tailor this.")
    end

    it "creates chat with the correct model and provider" do
      settings.provider = "anthropic"
      settings.model = "claude-sonnet-4-5-20250929"
      service = described_class.new(settings)

      service.chat(system_prompt: "test", user_prompt: "test")

      expect(RubyLLM).to have_received(:chat).with(model: "claude-sonnet-4-5-20250929", provider: :anthropic)
    end

    it "passes temperature to the chat" do
      settings.temperature = 1.2
      service = described_class.new(settings)

      service.chat(system_prompt: "test", user_prompt: "test")

      expect(mock_chat).to have_received(:with_temperature).with(1.2)
    end

    it "passes max_tokens when present" do
      settings.max_tokens = 4096
      service = described_class.new(settings)

      service.chat(system_prompt: "test", user_prompt: "test")

      expect(mock_chat).to have_received(:with_max_tokens).with(4096)
    end

    it "does not pass max_tokens when nil" do
      settings.max_tokens = nil
      service = described_class.new(settings)

      service.chat(system_prompt: "test", user_prompt: "test")

      expect(mock_chat).not_to have_received(:with_max_tokens)
    end
  end

  describe "provider configuration" do
    it "configures OpenAI provider" do
      settings.provider = "openai"
      settings.api_key = "sk-openai-key"
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:openai_api_key=).with("sk-openai-key") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end

    it "configures Anthropic provider" do
      settings.provider = "anthropic"
      settings.api_key = "sk-ant-key"
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:anthropic_api_key=).with("sk-ant-key") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end

    it "configures Gemini provider" do
      settings.provider = "gemini"
      settings.api_key = "gemini-key"
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:gemini_api_key=).with("gemini-key") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end

    it "configures Ollama provider with base URL" do
      settings.provider = "ollama"
      settings.base_url = "http://myserver:11434"
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:ollama_api_base=).with("http://myserver:11434/v1") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end

    it "configures Ollama by stripping stale path from base URL" do
      settings.provider = "ollama"
      settings.base_url = "http://localhost:11434/api/"
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:ollama_api_base=).with("http://localhost:11434/v1") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end

    it "configures Ollama with default URL when base_url is nil" do
      settings.provider = "ollama"
      settings.base_url = nil
      service = described_class.new(settings)

      expect(RubyLLM).to receive(:configure).and_yield(
        double.tap { |c| expect(c).to receive(:ollama_api_base=).with("http://localhost:11434/v1") }
      )

      service.chat(system_prompt: "test", user_prompt: "test")
    end
  end
end
