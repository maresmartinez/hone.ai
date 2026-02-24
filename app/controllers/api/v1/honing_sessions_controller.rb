module Api
  module V1
    class HoningSessionsController < ApplicationController
      def index
        page = (params[:page] || 1).to_i
        per_page = (params[:per_page] || 20).to_i

        sessions = HoningSession.recent
        total = sessions.count
        paginated = sessions.offset((page - 1) * per_page).limit(per_page)

        render json: {
          honing_sessions: paginated.map { |s| serialize_session(s) },
          meta: { total: total, page: page, per_page: per_page }
        }
      end

      def create
        settings = LlmSetting.active_setting
        unless settings
          return render json: { error: "No active LLM setting configured. Please configure settings first." },
                        status: :unprocessable_entity
        end

        session = HoningSession.new(session_params)
        session.provider = settings.provider
        session.model = settings.model

        unless session.valid?
          return render json: { errors: session.errors.messages }, status: :unprocessable_entity
        end

        session.save!
        ResumeHoneService.new(session).call
        session.reload

        render json: serialize_session(session), status: :created
      end

      def show
        session = HoningSession.find(params[:id])
        render json: serialize_session(session)
      end

      def destroy
        session = HoningSession.find(params[:id])
        session.destroy!
        head :no_content
      end

      private

      def session_params
        permitted = params.require(:honing_session).permit(:original_resume, :job_description, :job_url)
        permitted[:original_resume] = permitted[:original_resume]&.strip
        permitted[:job_description] = permitted[:job_description]&.strip
        permitted
      end

      def serialize_session(session)
        {
          id: session.id,
          original_resume: session.original_resume,
          job_description: session.job_description,
          job_url: session.job_url,
          honed_resume: session.honed_resume,
          provider: session.provider,
          model: session.model,
          status: session.status,
          error_message: session.error_message,
          created_at: session.created_at
        }
      end
    end
  end
end
