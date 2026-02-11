module Api
  module V1
    class SettingsController < ApplicationController
      def show
        setting = LlmSetting.instance
        render json: serialize_setting(setting)
      end

      def update
        setting = LlmSetting.instance
        setting.api_key = nil if clear_api_key?

        if setting.update(setting_params)
          render json: serialize_setting(setting)
        else
          render json: { errors: setting.errors.messages }, status: :unprocessable_entity
        end
      end

      private

      def setting_params
        params.require(:setting).permit(:provider, :model, :api_key, :base_url, :temperature).tap do |p|
          p.delete(:api_key) if clear_api_key?
        end
      end

      def clear_api_key?
        return false unless params[:setting]&.key?(:api_key)

        params[:setting][:api_key].blank?
      end

      def serialize_setting(setting)
        {
          provider: setting.provider,
          model: setting.model,
          api_key: mask_api_key(setting.api_key),
          base_url: setting.base_url,
          temperature: setting.temperature
        }
      end

      def mask_api_key(key)
        return nil if key.blank?
        return "***" if key.length < 12

        "#{key[0, 3]}***#{key[-6, 6]}"
      end
    end
  end
end
