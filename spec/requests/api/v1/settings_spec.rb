require "rails_helper"

RSpec.describe "Api::V1::Settings" do
  describe "GET /api/v1/settings" do
    it "returns all settings ordered by name" do
      create(:llm_setting, name: "Bravo")
      create(:llm_setting, :active, name: "Alpha")

      get "/api/v1/settings"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json.length).to eq(2)
      expect(json[0]["name"]).to eq("Alpha")
      expect(json[1]["name"]).to eq("Bravo")
    end

    it "returns empty array when no settings exist" do
      get "/api/v1/settings"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq([])
    end

    it "includes id, name, active, and masked api_key" do
      setting = create(:llm_setting, :active, name: "Test", api_key: "sk-test-key-123")

      get "/api/v1/settings"

      json = response.parsed_body.first
      expect(json["id"]).to eq(setting.id)
      expect(json["name"]).to eq("Test")
      expect(json["active"]).to be true
      expect(json["api_key"]).to eq("sk-***ey-123")
      expect(json).to have_key("max_tokens")
    end

    it "returns *** for API keys shorter than 12 characters" do
      create(:llm_setting, name: "Short Key", api_key: "short-key")

      get "/api/v1/settings"

      json = response.parsed_body.first
      expect(json["api_key"]).to eq("***")
    end

    it "returns null for api_key when none is set" do
      create(:llm_setting, name: "No Key", api_key: nil)

      get "/api/v1/settings"

      json = response.parsed_body.first
      expect(json["api_key"]).to be_nil
    end
  end

  describe "POST /api/v1/settings" do
    it "creates a new setting" do
      post "/api/v1/settings", params: {
        setting: { name: "My OpenAI", provider: "openai", model: "gpt-4o", api_key: "sk-test-key-value" }
      }

      expect(response).to have_http_status(:created)
      json = response.parsed_body
      expect(json["name"]).to eq("My OpenAI")
      expect(json["id"]).to be_present
    end

    it "auto-activates the first setting created" do
      post "/api/v1/settings", params: {
        setting: { name: "First", provider: "openai", model: "gpt-4o" }
      }

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["active"]).to be true
    end

    it "does not auto-activate subsequent settings" do
      create(:llm_setting, :active, name: "Existing")

      post "/api/v1/settings", params: {
        setting: { name: "Second", provider: "openai", model: "gpt-4o" }
      }

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["active"]).to be false
    end

    it "returns 422 for duplicate name" do
      create(:llm_setting, name: "Duplicate")

      post "/api/v1/settings", params: {
        setting: { name: "Duplicate", provider: "openai", model: "gpt-4o" }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]["name"]).to include("has already been taken")
    end

    it "returns 422 for missing name" do
      post "/api/v1/settings", params: {
        setting: { provider: "openai", model: "gpt-4o" }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]["name"]).to include("can't be blank")
    end
  end

  describe "GET /api/v1/settings/:id" do
    it "returns a single setting" do
      setting = create(:llm_setting, name: "Test")

      get "/api/v1/settings/#{setting.id}"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["id"]).to eq(setting.id)
      expect(json["name"]).to eq("Test")
    end

    it "returns 404 for non-existent setting" do
      get "/api/v1/settings/999999"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "PATCH /api/v1/settings/:id" do
    it "updates provider and model" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { provider: "anthropic", model: "claude-sonnet-4-5-20250929" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["provider"]).to eq("anthropic")
      expect(json["model"]).to eq("claude-sonnet-4-5-20250929")
    end

    it "updates name" do
      setting = create(:llm_setting, name: "Old Name")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { name: "New Name" }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["name"]).to eq("New Name")
    end

    it "updates API key and returns masked value" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { api_key: "sk-ant-new-key-value" }
      }

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["api_key"]).to eq("sk-***-value")

      expect(setting.reload.api_key).to eq("sk-ant-new-key-value")
    end

    it "clears API key when sent as empty string" do
      setting = create(:llm_setting, name: "Test", api_key: "sk-test-key-123")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { api_key: "" }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["api_key"]).to be_nil
      expect(setting.reload.api_key).to be_nil
    end

    it "clears API key when sent as null" do
      setting = create(:llm_setting, name: "Test", api_key: "sk-test-key-123")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { api_key: nil }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["api_key"]).to be_nil
      expect(setting.reload.api_key).to be_nil
    end

    it "updates temperature" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { temperature: 1.5 }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["temperature"]).to eq(1.5)
    end

    it "updates max_tokens" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { max_tokens: 4096 }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["max_tokens"]).to eq(4096)
    end

    it "clears max_tokens when set to null" do
      setting = create(:llm_setting, name: "Test", max_tokens: 4096)

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { max_tokens: nil }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["max_tokens"]).to be_nil
    end

    it "returns 422 for invalid max_tokens" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { max_tokens: -1 }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]["max_tokens"]).to be_present
    end

    it "returns 422 for invalid temperature" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { temperature: 3.0 }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]["temperature"]).to include("must be less than or equal to 2.0")
    end

    it "returns 422 for invalid provider" do
      setting = create(:llm_setting, name: "Test")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { provider: "invalid_provider" }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]["provider"]).to be_present
    end

    it "ignores unknown params" do
      setting = create(:llm_setting, name: "Test", provider: "openai")

      patch "/api/v1/settings/#{setting.id}", params: {
        setting: { provider: "anthropic", unknown_field: "hacked" }
      }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["provider"]).to eq("anthropic")
    end
  end

  describe "DELETE /api/v1/settings/:id" do
    it "deletes a setting and returns 204" do
      setting = create(:llm_setting, name: "Deletable")

      delete "/api/v1/settings/#{setting.id}"

      expect(response).to have_http_status(:no_content)
      expect(LlmSetting.find_by(id: setting.id)).to be_nil
    end

    it "returns 404 for non-existent setting" do
      delete "/api/v1/settings/999999"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "PATCH /api/v1/settings/:id/activate" do
    it "activates the setting and deactivates others" do
      active_setting = create(:llm_setting, :active, name: "Current Active")
      new_setting = create(:llm_setting, name: "New Active")

      patch "/api/v1/settings/#{new_setting.id}/activate"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["active"]).to be true
      expect(active_setting.reload.active).to be false
    end

    it "returns 404 for non-existent setting" do
      patch "/api/v1/settings/999999/activate"

      expect(response).to have_http_status(:not_found)
    end
  end
end
