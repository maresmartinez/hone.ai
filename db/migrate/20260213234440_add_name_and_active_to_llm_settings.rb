class AddNameAndActiveToLlmSettings < ActiveRecord::Migration[8.1]
  def up
    add_column :llm_settings, :name, :string
    add_column :llm_settings, :active, :boolean, default: false, null: false

    LlmSetting.reset_column_information
    LlmSetting.find_each do |setting|
      setting.update_columns(name: "Default", active: true)
    end

    change_column_null :llm_settings, :name, false
    add_index :llm_settings, :name, unique: true
  end

  def down
    remove_index :llm_settings, :name
    remove_column :llm_settings, :name
    remove_column :llm_settings, :active
  end
end
