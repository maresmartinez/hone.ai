require "rails_helper"

RSpec.describe "Api::V1::Settings" do
  describe "GET /api/v1/settings" do
    it "returns 200 with setting attributes" do
      setting = create(:llm_setting)

      get "/api/v1/settings"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["provider"]).to eq(setting.provider)
      expect(json["model"]).to eq(setting.model)
      expect(json["temperature"]).to eq(setting.temperature)
    end

    it "masks the API key showing first 3 and last 6 characters" do
      create(:llm_setting, api_key: "sk-test-key-123")

      get "/api/v1/settings"

      json = response.parsed_body
      expect(json["api_key"]).to eq("sk-***ey-123")
    end

    it "returns *** for API keys shorter than 12 characters" do
      create(:llm_setting, api_key: "short-key")

      get "/api/v1/settings"

      json = response.parsed_body
      expect(json["api_key"]).to eq("***")
    end

    it "returns null for api_key when none is set" do
      create(:llm_setting, api_key: nil)

      get "/api/v1/settings"

      json = response.parsed_body
      expect(json["api_key"]).to be_nil
    end

    it "creates default settings if none exist" do
      expect(LlmSetting.count).to eq(0)

      get "/api/v1/settings"

      expect(response).to have_http_status(:ok)
      expect(LlmSetting.count).to eq(1)
    end
  end

  describe "PATCH /api/v1/settings" do
    it "updates provider and model" do
      create(:llm_setting)

      patch "/api/v1/settings", params: {
        setting: { provider: "anthropic", model: "claude-sonnet-4-5-20250929" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["provider"]).to eq("anthropic")
      expect(json["model"]).to eq("claude-sonnet-4-5-20250929")
    end

    it "updates API key and returns masked value in response" do
      create(:llm_setting)

      patch "/api/v1/settings", params: {
        setting: { api_key: "sk-ant-new-key-value" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["api_key"]).to eq("sk-***-value")

      setting = LlmSetting.first
      expect(setting.api_key).to eq("sk-ant-new-key-value")
    end

    it "clears API key when sent as empty string" do
      create(:llm_setting, api_key: "sk-test-key-123")

      patch "/api/v1/settings", params: {
        setting: { api_key: "" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["api_key"]).to be_nil

      setting = LlmSetting.first
      expect(setting.api_key).to be_nil
    end

    it "clears API key when sent as null" do
      create(:llm_setting, api_key: "sk-test-key-123")

      patch "/api/v1/settings", params: {
        setting: { api_key: nil }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["api_key"]).to be_nil

      setting = LlmSetting.first
      expect(setting.api_key).to be_nil
    end

    it "updates temperature" do
      create(:llm_setting)

      patch "/api/v1/settings", params: {
        setting: { temperature: 1.5 }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["temperature"]).to eq(1.5)
    end

    it "returns 422 for invalid temperature" do
      create(:llm_setting)

      patch "/api/v1/settings", params: {
        setting: { temperature: 3.0 }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      json = response.parsed_body
      expect(json["errors"]["temperature"]).to include("must be less than or equal to 2.0")
    end

    it "returns 422 for invalid provider" do
      create(:llm_setting)

      patch "/api/v1/settings", params: {
        setting: { provider: "invalid_provider" }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      json = response.parsed_body
      expect(json["errors"]["provider"]).to be_present
    end

    it "ignores unknown params" do
      create(:llm_setting, provider: "openai")

      patch "/api/v1/settings", params: {
        setting: { provider: "anthropic", unknown_field: "hacked" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["provider"]).to eq("anthropic")
    end
  end
end
