class ResumeTailorService
  def initialize(session)
    @session = session
  end

  def call
    @session.update!(status: :processing)

    result = LlmService.new.chat(
      system_prompt: build_system_prompt,
      user_prompt: build_user_prompt
    )

    @session.update!(
      tailored_resume: result,
      status: :completed
    )

    @session
  rescue StandardError => e
    @session.update!(
      status: :failed,
      error_message: e.message
    )
    @session
  end

  private

  def build_system_prompt
    <<~PROMPT
      You are an expert resume writer and career coach. Your task is to tailor
      a resume to better match a specific job posting.

      Guidelines:
      - Preserve all factual information (dates, company names, education)
      - Rewrite bullet points to emphasize relevant skills and experience
      - Use keywords and phrases from the job description naturally
      - Maintain the original resume's format and structure
      - Do not fabricate experience or skills the candidate doesn't have
      - Keep the same general length as the original resume
      - Return ONLY the tailored resume text, no commentary
    PROMPT
  end

  def build_user_prompt
    <<~PROMPT
      ## Original Resume

      #{@session.original_resume}

      ## Job Description

      #{@session.job_description}

      ## Task

      Please tailor the resume above to better match the job description.
      Return only the tailored resume.
    PROMPT
  end
end
