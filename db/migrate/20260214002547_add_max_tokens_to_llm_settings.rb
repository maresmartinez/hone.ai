class AddMaxTokensToLlmSettings < ActiveRecord::Migration[8.1]
  def change
    add_column :llm_settings, :max_tokens, :integer
  end
end
