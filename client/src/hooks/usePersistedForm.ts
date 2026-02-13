import { useEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'

const STORAGE_KEY = 'tailor-form-draft'
const DEBOUNCE_MS = 500

interface DraftData {
  resume: string
  jobDescription: string
  jobUrl: string
  activeTab: string
}

interface UsePersistedFormReturn {
  initialValues: DraftData
  clearDraft: () => void
}

function loadDraft(): DraftData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DraftData
    if (parsed.resume || parsed.jobDescription || parsed.jobUrl) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

const DEFAULT_VALUES: DraftData = {
  resume: '',
  jobDescription: '',
  jobUrl: '',
  activeTab: 'paste',
}

export function usePersistedForm(current: DraftData): UsePersistedFormReturn {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initialRef = useRef<DraftData>(loadDraft() ?? DEFAULT_VALUES)
  const toastedRef = useRef(false)

  // Show toast once if draft was restored
  useEffect(() => {
    if (!toastedRef.current && initialRef.current !== DEFAULT_VALUES) {
      toastedRef.current = true
      toast.info('Draft restored')
    }
  }, [])

  // Debounced save
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      if (current.resume || current.jobDescription || current.jobUrl) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    }, DEBOUNCE_MS)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [current])

  const clearDraft = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { initialValues: initialRef.current, clearDraft }
}
