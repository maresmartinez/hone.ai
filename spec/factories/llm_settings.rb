FactoryBot.define do
  factory :llm_setting do
    provider { "openai" }
    model { "gpt-4o" }
    api_key { "sk-test-key-123" }
    temperature { 0.7 }
  end
end
