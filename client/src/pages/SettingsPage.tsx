import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Check, Eye, EyeOff } from 'lucide-react'
import {
  useSettings,
  useCreateSetting,
  useUpdateSetting,
  useDeleteSetting,
  useActivateSetting,
} from '@/hooks/useSettings'
import { ApiError } from '@/lib/api'
import type { Settings } from '@/types/settings'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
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

function SettingFormDialog({
  open,
  onOpenChange,
  initialData,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData: Settings | null
}): React.JSX.Element {
  const isEditing = initialData !== null
  const createMutation = useCreateSetting()
  const updateMutation = useUpdateSetting()

  const [name, setName] = useState(initialData?.name ?? '')
  const [provider, setProvider] = useState<Settings['provider']>(initialData?.provider ?? 'openai')
  const [model, setModel] = useState(initialData?.model ?? 'gpt-4o')
  const [apiKey, setApiKey] = useState(initialData?.api_key ?? '')
  const [apiKeyDirty, setApiKeyDirty] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [baseUrl, setBaseUrl] = useState(initialData?.base_url ?? '')
  const [temperature, setTemperature] = useState(initialData?.temperature ?? 0.7)
  const [maxTokens, setMaxTokens] = useState<string>(initialData?.max_tokens?.toString() ?? '')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const isPending = createMutation.isPending || updateMutation.isPending

  function resetForm(): void {
    setName(initialData?.name ?? '')
    setProvider(initialData?.provider ?? 'openai')
    setModel(initialData?.model ?? 'gpt-4o')
    setApiKey(initialData?.api_key ?? '')
    setApiKeyDirty(false)
    setShowApiKey(false)
    setBaseUrl(initialData?.base_url ?? '')
    setTemperature(initialData?.temperature ?? 0.7)
    setMaxTokens(initialData?.max_tokens?.toString() ?? '')
    setFieldErrors({})
  }

  function handleOpenChange(nextOpen: boolean): void {
    if (nextOpen) {
      resetForm()
    }
    onOpenChange(nextOpen)
  }

  function handleError(error: Error): void {
    if (error instanceof ApiError && error.status === 422) {
      const errors = error.data.errors as Record<string, string[]> | undefined
      if (errors) {
        setFieldErrors(errors)
        return
      }
    }
    toast.error(isEditing ? 'Failed to update setting' : 'Failed to create setting')
  }

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault()
    setFieldErrors({})

    if (isEditing) {
      const payload: Partial<Settings> = {
        name,
        provider,
        model,
        base_url: baseUrl || null,
        temperature,
        max_tokens: maxTokens ? parseInt(maxTokens, 10) : null,
      }
      if (apiKeyDirty) {
        payload.api_key = apiKey || null
      }

      updateMutation.mutate(
        { id: initialData.id, data: payload },
        {
          onSuccess: () => {
            toast.success('Setting updated')
            onOpenChange(false)
          },
          onError: handleError,
        },
      )
    } else {
      const payload: Partial<Settings> = {
        name,
        provider,
        model,
        api_key: apiKey || null,
        base_url: baseUrl || null,
        temperature,
        max_tokens: maxTokens ? parseInt(maxTokens, 10) : null,
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success('Setting created')
          onOpenChange(false)
        },
        onError: handleError,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Setting' : 'Add Setting'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the LLM configuration.'
              : 'Configure a new LLM provider setting.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="setting-name">Name</Label>
            <Input
              id="setting-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My OpenAI"
            />
            {fieldErrors.name && (
              <p className="text-sm text-destructive">{fieldErrors.name[0]}</p>
            )}
          </div>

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

          <div className="space-y-2">
            <Label htmlFor="max-tokens">
              Max Tokens{' '}
              <span className="text-muted-foreground font-normal">— leave empty for unlimited</span>
            </Label>
            <Input
              id="max-tokens"
              type="number"
              min={1}
              step={1}
              value={maxTokens}
              onChange={(e) => setMaxTokens(e.target.value)}
              placeholder="e.g. 4096"
            />
            {fieldErrors.max_tokens && (
              <p className="text-sm text-destructive">{fieldErrors.max_tokens[0]}</p>
            )}
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending
              ? (isEditing ? 'Saving…' : 'Creating…')
              : (isEditing ? 'Save Changes' : 'Create Setting')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function SettingCard({
  setting,
  onEdit,
}: {
  setting: Settings
  onEdit: (setting: Settings) => void
}): React.JSX.Element {
  const deleteMutation = useDeleteSetting()
  const activateMutation = useActivateSetting()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {setting.name}
          {setting.active && <Badge>Active</Badge>}
        </CardTitle>
        <CardDescription>
          {PROVIDERS.find((p) => p.value === setting.provider)?.label ?? setting.provider} / {setting.model}
        </CardDescription>
        <CardAction>
          <div className="flex gap-1">
            {!setting.active && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  activateMutation.mutate(setting.id, {
                    onSuccess: () => toast.success(`"${setting.name}" is now active`),
                    onError: () => toast.error('Failed to activate setting'),
                  })
                }
                disabled={activateMutation.isPending}
                aria-label={`Activate ${setting.name}`}
              >
                <Check className="size-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(setting)}
              aria-label={`Edit ${setting.name}`}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                deleteMutation.mutate(setting.id, {
                  onSuccess: () => toast.success(`"${setting.name}" deleted`),
                  onError: () => toast.error('Failed to delete setting'),
                })
              }
              disabled={deleteMutation.isPending || setting.active}
              aria-label={`Delete ${setting.name}`}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

export default function SettingsPage(): React.JSX.Element {
  const { data: settings, isLoading } = useSettings()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSetting, setEditingSetting] = useState<Settings | null>(null)

  function handleAdd(): void {
    setEditingSetting(null)
    setDialogOpen(true)
  }

  function handleEdit(setting: Settings): void {
    setEditingSetting(setting)
    setDialogOpen(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <Button onClick={handleAdd}>
          <Plus className="size-4 mr-2" />
          Add Setting
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4 max-w-2xl">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : settings && settings.length > 0 ? (
        <div className="space-y-4 max-w-2xl">
          {settings.map((setting) => (
            <SettingCard key={setting.id} setting={setting} onEdit={handleEdit} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No settings configured yet. Add one to get started.</p>
      )}

      <SettingFormDialog
        key={editingSetting?.id ?? 'new'}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialData={editingSetting}
      />
    </div>
  )
}
