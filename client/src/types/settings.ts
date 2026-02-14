export interface Settings {
  id: number;
  name: string;
  provider: "openai" | "anthropic" | "ollama" | "gemini";
  model: string;
  api_key: string | null;
  base_url: string | null;
  temperature: number;
  max_tokens: number | null;
  active: boolean;
}
