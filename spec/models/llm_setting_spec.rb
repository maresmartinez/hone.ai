require "rails_helper"

RSpec.describe LlmSetting, type: :model do
  describe "validations" do
    subject { build(:llm_setting) }

    it { should validate_presence_of(:provider) }
    it { should validate_inclusion_of(:provider).in_array(LlmSetting::PROVIDERS) }
    it { should validate_presence_of(:model) }
    it { should validate_numericality_of(:temperature).is_greater_than_or_equal_to(0.0).is_less_than_or_equal_to(2.0) }

    it "is valid with default factory" do
      expect(subject).to be_valid
    end

    it "is invalid without provider" do
      subject.provider = nil
      expect(subject).not_to be_valid
    end

    it "is invalid with unsupported provider" do
      subject.provider = "unsupported"
      expect(subject).not_to be_valid
    end

    it "is invalid with temperature out of range" do
      subject.temperature = 3.0
      expect(subject).not_to be_valid
    end

    it "is valid with a base_url" do
      subject.base_url = "http://localhost:11434"
      expect(subject).to be_valid
    end

    it "is invalid with a non-URL base_url" do
      subject.base_url = "not-a-url"
      expect(subject).not_to be_valid
    end
  end

  describe ".instance" do
    it "returns existing row" do
      existing = create(:llm_setting)
      expect(LlmSetting.instance).to eq(existing)
    end

    it "creates default row when none exists" do
      expect { LlmSetting.instance }.to change(LlmSetting, :count).from(0).to(1)
    end
  end

  describe "singleton enforcement" do
    it "prevents creation of a second row" do
      create(:llm_setting)
      second = build(:llm_setting)
      expect(second).not_to be_valid
      expect(second.errors[:base]).to include("Only one LLM setting row is allowed")
    end
  end

  describe "encryption" do
    it "encrypts api_key at rest" do
      setting = create(:llm_setting, api_key: "sk-secret-key")
      raw_value = ActiveRecord::Base.connection.execute(
        "SELECT api_key FROM llm_settings WHERE id = #{setting.id}"
      ).first["api_key"]

      expect(raw_value).not_to eq("sk-secret-key")
      expect(setting.reload.api_key).to eq("sk-secret-key")
    end
  end
end
