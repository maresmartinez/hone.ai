class LlmSetting < ApplicationRecord
  PROVIDERS = %w[openai anthropic ollama gemini].freeze

  encrypts :api_key, deterministic: false

  validates :name, presence: true, uniqueness: true
  validates :provider, presence: true, inclusion: { in: PROVIDERS }
  validates :model, presence: true
  validates :temperature, numericality: { greater_than_or_equal_to: 0.0, less_than_or_equal_to: 2.0 }
  validates :max_tokens, numericality: { greater_than: 0, only_integer: true }, allow_nil: true
  validates :base_url, format: { with: %r{\Ahttps?://\S+\z}i, message: "must be a valid URL" }, allow_blank: true

  scope :active, -> { where(active: true) }

  def self.active_setting
    active.first
  end

  def activate!
    transaction do
      self.class.where.not(id: id).update_all(active: false)
      update!(active: true)
    end
  end
end
