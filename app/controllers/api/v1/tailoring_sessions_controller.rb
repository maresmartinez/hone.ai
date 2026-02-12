module Api
  module V1
    class TailoringSessionsController < ApplicationController
      def index
        page = (params[:page] || 1).to_i
        per_page = (params[:per_page] || 20).to_i

        sessions = TailoringSession.recent
        total = sessions.count
        paginated = sessions.offset((page - 1) * per_page).limit(per_page)

        render json: {
          tailoring_sessions: paginated.map { |s| serialize_session(s) },
          meta: { total: total, page: page, per_page: per_page }
        }
      end

      def create
        settings = LlmSetting.instance
        session = TailoringSession.new(session_params)
        session.provider = settings.provider
        session.model = settings.model

        unless session.valid?
          return render json: { errors: session.errors.messages }, status: :unprocessable_entity
        end

        session.save!
        ResumeTailorService.new(session).call
        session.reload

        render json: serialize_session(session), status: :created
      end

      def show
        session = TailoringSession.find_by(id: params[:id])

        if session
          render json: serialize_session(session)
        else
          render json: { error: "Not found" }, status: :not_found
        end
      end

      def destroy
        session = TailoringSession.find_by(id: params[:id])

        if session
          session.destroy!
          head :no_content
        else
          render json: { error: "Not found" }, status: :not_found
        end
      end

      private

      def session_params
        params.require(:tailoring_session).permit(:original_resume, :job_description, :job_url)
      end

      def serialize_session(session)
        {
          id: session.id,
          original_resume: session.original_resume,
          job_description: session.job_description,
          job_url: session.job_url,
          tailored_resume: session.tailored_resume,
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
