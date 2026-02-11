class LlmSetting < ApplicationRecord
  PROVIDERS = %w[openai anthropic ollama gemini].freeze

  encrypts :api_key, deterministic: false

  validates :provider, presence: true, inclusion: { in: PROVIDERS }
  validates :model, presence: true
  validates :temperature, numericality: { greater_than_or_equal_to: 0.0, less_than_or_equal_to: 2.0 }
  validates :base_url, format: { with: %r{\Ahttps?://\S+\z}i, message: "must be a valid URL" }, allow_blank: true
  validate :enforce_singleton, on: :create

  def self.instance
    first || create!
  end

  private

  def enforce_singleton
    errors.add(:base, "Only one LLM setting row is allowed") if self.class.exists?
  end
end
