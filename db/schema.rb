# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_02_14_002547) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "llm_settings", force: :cascade do |t|
    t.boolean "active", default: false, null: false
    t.text "api_key"
    t.string "base_url"
    t.datetime "created_at", null: false
    t.integer "max_tokens"
    t.string "model", default: "gpt-4o", null: false
    t.string "name", null: false
    t.string "provider", default: "openai", null: false
    t.float "temperature", default: 0.7, null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_llm_settings_on_name", unique: true
  end

  create_table "tailoring_sessions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "error_message"
    t.text "job_description", null: false
    t.string "job_url"
    t.string "model", null: false
    t.text "original_resume", null: false
    t.string "provider", null: false
    t.integer "status", default: 0, null: false
    t.text "tailored_resume"
    t.datetime "updated_at", null: false
  end
end
