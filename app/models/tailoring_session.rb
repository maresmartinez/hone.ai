class TailoringSession < ApplicationRecord
  enum :status, { pending: 0, processing: 1, completed: 2, failed: 3 }

  validates :original_resume, presence: true
  validates :job_description, presence: true
  validates :provider, presence: true
  validates :model, presence: true

  before_validation :sanitize_text_fields

  scope :recent, -> { order(created_at: :desc) }
  scope :completed, -> { where(status: :completed) }

  private

  def sanitize_text_fields
    sanitizer = Rails::HTML5::SafeListSanitizer.new
    self.original_resume = sanitizer.sanitize(original_resume&.strip, tags: [])
    self.job_description = sanitizer.sanitize(job_description&.strip, tags: [])
  end
end
