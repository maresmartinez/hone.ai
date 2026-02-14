require "rails_helper"

RSpec.describe LlmSetting, type: :model do
  describe "validations" do
    subject { build(:llm_setting) }

    it { should validate_presence_of(:provider) }
    it { should validate_inclusion_of(:provider).in_array(LlmSetting::PROVIDERS) }
    it { should validate_presence_of(:model) }
    it { should validate_presence_of(:name) }
    it { should validate_numericality_of(:temperature).is_greater_than_or_equal_to(0.0).is_less_than_or_equal_to(2.0) }
    it { should validate_numericality_of(:max_tokens).only_integer.is_greater_than(0).allow_nil }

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

  describe "name uniqueness" do
    it "is invalid with a duplicate name" do
      create(:llm_setting, name: "My Setting")
      duplicate = build(:llm_setting, name: "My Setting")
      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:name]).to include("has already been taken")
    end
  end

  describe ".active_setting" do
    it "returns the active setting" do
      create(:llm_setting, name: "Inactive")
      active = create(:llm_setting, :active, name: "Active")
      expect(LlmSetting.active_setting).to eq(active)
    end

    it "returns nil when no setting is active" do
      create(:llm_setting, name: "Inactive")
      expect(LlmSetting.active_setting).to be_nil
    end
  end

  describe "#activate!" do
    it "activates the setting and deactivates all others" do
      setting1 = create(:llm_setting, :active, name: "Setting 1")
      setting2 = create(:llm_setting, name: "Setting 2")

      setting2.activate!

      expect(setting2.reload.active).to be true
      expect(setting1.reload.active).to be false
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
