require "rails_helper"

RSpec.describe "Api::V1::JobScraper", type: :request do
  let(:url) { "https://example.com/jobs/senior-engineer" }

  describe "POST /api/v1/job_scraper" do
    it "returns scraped text for a valid URL" do
      html = "<html><body><h1>Software Engineer</h1><p>Great opportunity.</p></body></html>"
      stub_request(:get, url).to_return(status: 200, body: html, headers: { "Content-Type" => "text/html" })

      post "/api/v1/job_scraper", params: { url: url }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["text"]).to include("Software Engineer")
      expect(json["text"]).to include("Great opportunity.")
    end

    it "returns 422 for invalid URL" do
      post "/api/v1/job_scraper", params: { url: "not-a-url" }

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["error"]).to eq("Invalid URL")
    end

    it "returns 422 when the remote server returns an error" do
      stub_request(:get, url).to_return(status: 404, body: "Not Found")

      post "/api/v1/job_scraper", params: { url: url }

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["error"]).to eq("Failed to fetch: HTTP 404")
    end
  end
end
