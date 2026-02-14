require "rails_helper"

RSpec.describe "Api::V1::TailoringSessions" do
  describe "POST /api/v1/tailoring_sessions" do
    let!(:settings) { create(:llm_setting, :active, name: "Default") }

    before do
      allow_any_instance_of(ResumeTailorService).to receive(:call).and_wrap_original do |_method, *_args|
        # Simulate the service completing the session
        TailoringSession.last.update!(
          status: :completed,
          tailored_resume: "# Tailored Resume\nSenior Software Engineer..."
        )
        TailoringSession.last
      end
    end

    it "creates a session and returns the result" do
      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          original_resume: "# John Doe\nSoftware Engineer",
          job_description: "Looking for a senior developer",
          job_url: "https://example.com/jobs/123"
        }
      }

      expect(response).to have_http_status(:created)
      json = response.parsed_body
      expect(json["original_resume"]).to eq("# John Doe\nSoftware Engineer")
      expect(json["job_description"]).to eq("Looking for a senior developer")
      expect(json["job_url"]).to eq("https://example.com/jobs/123")
      expect(json["tailored_resume"]).to eq("# Tailored Resume\nSenior Software Engineer...")
      expect(json["status"]).to eq("completed")
      expect(json["id"]).to be_present
      expect(json["created_at"]).to be_present
    end

    it "sets provider and model from current settings" do
      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          original_resume: "# John Doe",
          job_description: "Senior developer needed"
        }
      }

      expect(response).to have_http_status(:created)
      json = response.parsed_body
      expect(json["provider"]).to eq(settings.provider)
      expect(json["model"]).to eq(settings.model)
    end

    it "returns 422 for missing resume" do
      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          job_description: "Looking for a developer"
        }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      json = response.parsed_body
      expect(json["errors"]["original_resume"]).to include("can't be blank")
    end

    it "returns 422 when no active setting exists" do
      settings.update_columns(active: false)

      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          original_resume: "# John Doe",
          job_description: "Senior developer needed"
        }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      json = response.parsed_body
      expect(json["error"]).to include("No active LLM setting configured")
    end

    it "returns 422 for missing job description" do
      post "/api/v1/tailoring_sessions", params: {
        tailoring_session: {
          original_resume: "# John Doe"
        }
      }

      expect(response).to have_http_status(:unprocessable_entity)
      json = response.parsed_body
      expect(json["errors"]["job_description"]).to include("can't be blank")
    end
  end

  describe "GET /api/v1/tailoring_sessions" do
    it "returns sessions in descending created_at order" do
      old_session = create(:tailoring_session, :completed, created_at: 2.days.ago)
      new_session = create(:tailoring_session, :completed, created_at: 1.hour.ago)

      get "/api/v1/tailoring_sessions"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      ids = json["tailoring_sessions"].map { |s| s["id"] }
      expect(ids).to eq([ new_session.id, old_session.id ])
      expect(json["meta"]["total"]).to eq(2)
      expect(json["meta"]["page"]).to eq(1)
      expect(json["meta"]["per_page"]).to eq(20)
    end

    it "respects page and per_page params" do
      create_list(:tailoring_session, 3, :completed)

      get "/api/v1/tailoring_sessions", params: { page: 2, per_page: 2 }

      json = response.parsed_body
      expect(json["tailoring_sessions"].length).to eq(1)
      expect(json["meta"]["total"]).to eq(3)
      expect(json["meta"]["page"]).to eq(2)
      expect(json["meta"]["per_page"]).to eq(2)
    end

    it "returns empty array when no sessions exist" do
      get "/api/v1/tailoring_sessions"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["tailoring_sessions"]).to eq([])
      expect(json["meta"]["total"]).to eq(0)
    end
  end

  describe "DELETE /api/v1/tailoring_sessions/:id" do
    it "deletes a session and returns 204" do
      session = create(:tailoring_session, :completed)

      delete "/api/v1/tailoring_sessions/#{session.id}"

      expect(response).to have_http_status(:no_content)
      expect(TailoringSession.find_by(id: session.id)).to be_nil
    end

    it "returns 404 for non-existent session" do
      delete "/api/v1/tailoring_sessions/999999"

      expect(response).to have_http_status(:not_found)
      json = response.parsed_body
      expect(json["error"]).to eq("Not found")
    end
  end

  describe "GET /api/v1/tailoring_sessions/:id" do
    it "returns a session" do
      session = create(:tailoring_session, :completed)

      get "/api/v1/tailoring_sessions/#{session.id}"

      expect(response).to have_http_status(:ok)
      json = response.parsed_body
      expect(json["id"]).to eq(session.id)
      expect(json["original_resume"]).to eq(session.original_resume)
      expect(json["job_description"]).to eq(session.job_description)
      expect(json["tailored_resume"]).to eq(session.tailored_resume)
      expect(json["status"]).to eq("completed")
      expect(json["provider"]).to eq(session.provider)
      expect(json["model"]).to eq(session.model)
      expect(json["error_message"]).to be_nil
      expect(json["created_at"]).to be_present
    end

    it "returns 404 for non-existent session" do
      get "/api/v1/tailoring_sessions/999999"

      expect(response).to have_http_status(:not_found)
      json = response.parsed_body
      expect(json["error"]).to eq("Not found")
    end
  end
end
