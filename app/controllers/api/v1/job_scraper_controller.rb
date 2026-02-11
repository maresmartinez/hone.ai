module Api
  module V1
    class JobScraperController < ApplicationController
      def create
        result = JobScraperService.new.call(params[:url])

        if result.success?
          render json: { text: result.text }
        else
          render json: { error: result.error }, status: :unprocessable_entity
        end
      end
    end
  end
end
