module Api
  module V1
    class SettingsController < ApplicationController
      def index
        settings = LlmSetting.all.order(:name)
        render json: settings.map { |s| serialize_setting(s) }
      end

      def show
        setting = LlmSetting.find(params[:id])
        render json: serialize_setting(setting)
      end

      def create
        setting = LlmSetting.new(setting_params)
        setting.active = true if LlmSetting.count == 0

        if setting.save
          render json: serialize_setting(setting), status: :created
        else
          render json: { errors: setting.errors.messages }, status: :unprocessable_entity
        end
      end

      def update
        setting = LlmSetting.find(params[:id])
        setting.api_key = nil if clear_api_key?

        if setting.update(setting_params)
          render json: serialize_setting(setting)
        else
          render json: { errors: setting.errors.messages }, status: :unprocessable_entity
        end
      end

      def destroy
        setting = LlmSetting.find(params[:id])
        setting.destroy!
        head :no_content
      end

      def activate
        setting = LlmSetting.find(params[:id])
        setting.activate!
        render json: serialize_setting(setting)
      end

      private

      def setting_params
        params.require(:setting).permit(:name, :provider, :model, :api_key, :base_url, :temperature, :max_tokens).tap do |p|
          p.delete(:api_key) if clear_api_key?
        end
      end

      def clear_api_key?
        return false unless params[:setting]&.key?(:api_key)

        params[:setting][:api_key].blank?
      end

      def serialize_setting(setting)
        {
          id: setting.id,
          name: setting.name,
          provider: setting.provider,
          model: setting.model,
          api_key: mask_api_key(setting.api_key),
          base_url: setting.base_url,
          temperature: setting.temperature,
          max_tokens: setting.max_tokens,
          active: setting.active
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
