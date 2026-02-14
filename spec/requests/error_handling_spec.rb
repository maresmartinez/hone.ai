require "rails_helper"

RSpec.describe "Error Handling" do
  describe "404 Not Found" do
    it "returns JSON for ActiveRecord::RecordNotFound" do
      get "/api/v1/tailoring_sessions/999999"

      expect(response).to have_http_status(:not_found)
      json = response.parsed_body
      expect(json["error"]).to eq("Not found")
    end
  end

  describe "400 Bad Request" do
    it "returns JSON for ActionController::ParameterMissing" do
      create(:llm_setting, :active, name: "Default")
      post "/api/v1/tailoring_sessions", params: {}

      expect(response).to have_http_status(:bad_request)
      json = response.parsed_body
      expect(json["error"]).to include("tailoring_session")
    end
  end

  describe "500 Internal Server Error" do
    it "returns JSON for unhandled exceptions" do
      create(:llm_setting, :active, name: "Default")

      allow_any_instance_of(ResumeTailorService)
        .to receive(:call)
        .and_raise(RuntimeError, "unexpected boom")

      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          original_resume: "My resume content here",
          job_description: "A job description here"
        }
      }

      expect(response).to have_http_status(:internal_server_error)
      json = response.parsed_body
      expect(json["error"]).to eq("Internal server error")
    end
  end
end
