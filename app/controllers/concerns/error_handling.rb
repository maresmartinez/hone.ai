module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from StandardError do |e|
      Rails.logger.error("Unhandled error: #{e.message}\n#{e.backtrace&.first(5)&.join("\n")}")
      render json: { error: "Internal server error" }, status: :internal_server_error
    end

    rescue_from ActiveRecord::RecordNotFound do |_e|
      render json: { error: "Not found" }, status: :not_found
    end

    rescue_from ActionController::ParameterMissing do |e|
      render json: { error: e.message }, status: :bad_request
    end
  end
end
