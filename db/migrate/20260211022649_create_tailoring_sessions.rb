class CreateTailoringSessions < ActiveRecord::Migration[8.1]
  def change
    create_table :tailoring_sessions do |t|
      t.text :original_resume, null: false
      t.text :job_description, null: false
      t.string :job_url
      t.text :tailored_resume
      t.string :provider, null: false
      t.string :model, null: false
      t.integer :status, null: false, default: 0
      t.text :error_message

      t.timestamps
    end
  end
end
