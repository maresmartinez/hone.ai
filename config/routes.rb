Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "health", to: "health#show"
      resources :settings, only: [ :index, :show, :create, :update, :destroy ] do
        member do
          patch :activate
        end
      end
      post "job_scraper", to: "job_scraper#create"
      resources :tailoring_sessions, only: [ :create, :show, :index, :destroy ]
    end
  end
end
