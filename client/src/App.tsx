import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface HealthResponse {
  status: string
}

function App() {
  const [health, setHealth] = useState<string | null>(null)

  useEffect(() => {
    api<HealthResponse>('/health')
      .then((data) => setHealth(data.status))
      .catch(() => setHealth('error'))
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Tailor AI</h1>
        <p className="text-muted-foreground">
          API Status: {health ?? 'loading...'}
        </p>
      </div>
    </div>
  )
}

export default App
