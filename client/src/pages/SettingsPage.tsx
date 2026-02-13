import { useState } from 'react'
import { toast } from 'sonner'
import { Eye, EyeOff } from 'lucide-react'
import { useSettings, useUpdateSettings } from '@/hooks/useSettings'
import { ApiError } from '@/lib/api'
import type { Settings } from '@/types/settings'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const PROVIDERS: { value: Settings['provider']; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'ollama', label: 'Ollama' },
  { value: 'gemini', label: 'Gemini' },
]

function temperatureLabel(temp: number): string {
  if (temp <= 0.3) return 'Conservative'
  if (temp <= 1.0) return 'Balanced'
  if (temp <= 1.5) return 'Creative'
  return 'Very Creative'
}

function SettingsForm({ initialData }: { initialData: Settings }): React.JSX.Element {
  const mutation = useUpdateSettings()

  const [provider, setProvider] = useState<Settings['provider']>(initialData.provider)
  const [model, setModel] = useState(initialData.model)
  const [apiKey, setApiKey] = useState(initialData.api_key ?? '')
  const [apiKeyDirty, setApiKeyDirty] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [baseUrl, setBaseUrl] = useState(initialData.base_url ?? '')
  const [temperature, setTemperature] = useState(initialData.temperature)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault()
    setFieldErrors({})

    const payload: Partial<Settings> = {
      provider,
      model,
      base_url: baseUrl || null,
      temperature,
    }

    if (apiKeyDirty) {
      payload.api_key = apiKey || null
    }

    mutation.mutate(payload, {
      onSuccess: () => {
        setApiKeyDirty(false)
        toast.success('Settings saved')
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 422) {
          const errors = error.data.errors as Record<string, string[]> | undefined
          if (errors) {
            setFieldErrors(errors)
            return
          }
        }
        toast.error('Failed to save settings')
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="provider">Provider</Label>
        <Select value={provider} onValueChange={(v) => setProvider(v as Settings['provider'])}>
          <SelectTrigger id="provider" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROVIDERS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldErrors.provider && (
          <p className="text-sm text-destructive">{fieldErrors.provider[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="model">Model</Label>
        <Input
          id="model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="e.g. gpt-4o"
        />
        {fieldErrors.model && (
          <p className="text-sm text-destructive">{fieldErrors.model[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="api-key">API Key</Label>
        <div className="relative">
          <Input
            id="api-key"
            type={showApiKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value)
              setApiKeyDirty(true)
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-9 w-9"
            onClick={() => setShowApiKey(!showApiKey)}
            aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
          >
            {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </Button>
        </div>
        {fieldErrors.api_key && (
          <p className="text-sm text-destructive">{fieldErrors.api_key[0]}</p>
        )}
      </div>

      {provider === 'ollama' && (
        <div className="space-y-2">
          <Label htmlFor="base-url">Base URL</Label>
          <Input
            id="base-url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="http://localhost:11434 (default)"
          />
          {fieldErrors.base_url && (
            <p className="text-sm text-destructive">{fieldErrors.base_url[0]}</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="temperature">
          Temperature{' '}
          <span className="text-muted-foreground font-normal">— {temperatureLabel(temperature)}</span>
        </Label>
        <Input
          id="temperature"
          type="number"
          min={0}
          max={2}
          step={0.1}
          value={temperature}
          onChange={(e) => setTemperature(Math.min(2, Math.max(0, parseFloat(e.target.value) || 0)))}
        />
        {fieldErrors.temperature && (
          <p className="text-sm text-destructive">{fieldErrors.temperature[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Save Settings'}
      </Button>
    </form>
  )
}

export default function SettingsPage(): React.JSX.Element {
  const { data: settings, isLoading } = useSettings()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      {isLoading || !settings ? (
        <div className="space-y-6 max-w-md">
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ) : (
        <SettingsForm initialData={settings} />
      )}
    </div>
  )
}
