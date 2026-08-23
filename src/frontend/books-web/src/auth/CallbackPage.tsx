import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CenteredMessage } from '../components/CenteredMessage'

// Self-heals a stray landing on /callback (reload/back-button onto an already-consumed,
// single-use Cognito code) back to the app. Normal callback processing never reaches this
// route — App.tsx's auth.isLoading guard covers that before <Routes> ever evaluates the path.
export function CallbackPage() {
  const navigate = useNavigate()

  useEffect(() => {
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <CenteredMessage>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Redirecting…</p>
    </CenteredMessage>
  )
}
