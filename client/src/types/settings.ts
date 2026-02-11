export interface Settings {
  provider: "openai" | "anthropic" | "ollama" | "gemini";
  model: string;
  api_key: string | null;
  base_url: string | null;
  temperature: number;
}
