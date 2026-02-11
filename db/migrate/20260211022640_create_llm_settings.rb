class CreateLlmSettings < ActiveRecord::Migration[8.1]
  def change
    create_table :llm_settings do |t|
      t.string :provider, null: false, default: "openai"
      t.string :model, null: false, default: "gpt-4o"
      t.text :api_key
      t.string :base_url
      t.float :temperature, null: false, default: 0.7

      t.timestamps
    end
  end
end
