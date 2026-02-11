require "rails_helper"

RSpec.describe TailoringSession, type: :model do
  describe "validations" do
    subject { build(:tailoring_session) }

    it { should validate_presence_of(:original_resume) }
    it { should validate_presence_of(:job_description) }
    it { should validate_presence_of(:provider) }
    it { should validate_presence_of(:model) }

    it "is valid with default factory" do
      expect(subject).to be_valid
    end

    it "is invalid without original_resume" do
      subject.original_resume = nil
      expect(subject).not_to be_valid
    end

    it "is invalid without job_description" do
      subject.job_description = nil
      expect(subject).not_to be_valid
    end
  end

  describe "enum" do
    it "defines status values correctly" do
      expect(TailoringSession.statuses).to eq(
        "pending" => 0,
        "processing" => 1,
        "completed" => 2,
        "failed" => 3
      )
    end
  end

  describe "scopes" do
    describe ".recent" do
      it "orders by created_at DESC" do
        old = create(:tailoring_session, created_at: 2.days.ago)
        new_session = create(:tailoring_session, created_at: 1.day.ago)

        expect(TailoringSession.recent).to eq([ new_session, old ])
      end
    end

    describe ".completed" do
      it "filters to completed sessions only" do
        completed = create(:tailoring_session, :completed)
        create(:tailoring_session) # pending
        create(:tailoring_session, :failed)

        expect(TailoringSession.completed).to eq([ completed ])
      end
    end
  end
end
