FactoryBot.define do
  factory :tailoring_session do
    original_resume { "# John Doe\nSoftware Engineer..." }
    job_description { "We are looking for a senior developer..." }
    provider { "openai" }
    model { "gpt-4o" }
    status { :pending }

    trait :completed do
      status { :completed }
      tailored_resume { "# John Doe\nSenior Software Engineer..." }
    end

    trait :failed do
      status { :failed }
      error_message { "API rate limit exceeded" }
    end
  end
end
