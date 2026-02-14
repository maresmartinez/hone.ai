FactoryBot.define do
  factory :llm_setting do
    sequence(:name) { |n| "Setting #{n}" }
    provider { "openai" }
    model { "gpt-4o" }
    api_key { "sk-test-key-123" }
    temperature { 0.7 }
    active { false }

    trait :active do
      active { true }
    end
  end
end
