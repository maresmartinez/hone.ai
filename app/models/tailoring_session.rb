class TailoringSession < ApplicationRecord
  enum :status, { pending: 0, processing: 1, completed: 2, failed: 3 }

  validates :original_resume, presence: true
  validates :job_description, presence: true
  validates :provider, presence: true
  validates :model, presence: true

  scope :recent, -> { order(created_at: :desc) }
  scope :completed, -> { where(status: :completed) }
end
