class RenameTailoringToHoning < ActiveRecord::Migration[8.1]
  def change
    rename_table :tailoring_sessions, :honing_sessions
    rename_column :honing_sessions, :tailored_resume, :honed_resume
  end
end
