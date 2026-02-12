require "rails_helper"

RSpec.describe ResumeTailorService do
  let(:session) { create(:tailoring_session) }
  let(:llm_service) { instance_double(LlmService) }

  before do
    allow(LlmService).to receive(:new).and_return(llm_service)
    allow(llm_service).to receive(:chat).and_return("# Tailored Resume\nSenior Software Engineer...")
  end

  describe "#call" do
    it "transitions session from pending to completed" do
      expect(session.status).to eq("pending")

      described_class.new(session).call

      expect(session.reload.status).to eq("completed")
    end

    it "saves the tailored resume to the session" do
      described_class.new(session).call

      expect(session.reload.tailored_resume).to eq("# Tailored Resume\nSenior Software Engineer...")
    end

    it "passes system and user prompts to the LLM service" do
      described_class.new(session).call

      expect(llm_service).to have_received(:chat).with(
        system_prompt: a_string_including("expert resume writer"),
        user_prompt: a_string_including(session.original_resume).and(
          a_string_including(session.job_description)
        )
      )
    end

    it "returns the session" do
      result = described_class.new(session).call

      expect(result).to eq(session)
    end

    context "when the LLM raises an error" do
      before do
        allow(llm_service).to receive(:chat).and_raise(StandardError, "API rate limit exceeded")
      end

      it "sets status to failed" do
        described_class.new(session).call

        expect(session.reload.status).to eq("failed")
      end

      it "saves the error message" do
        described_class.new(session).call

        expect(session.reload.error_message).to eq("API rate limit exceeded")
      end

      it "returns the session" do
        result = described_class.new(session).call

        expect(result).to eq(session)
      end
    end
  end
end
