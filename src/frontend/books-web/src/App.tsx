import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { NavBar } from './components/NavBar'
import { CenteredMessage } from './components/CenteredMessage'
import { SearchPage } from './features/search/SearchPage'
import { setAccessToken, setUnauthorizedHandler, notifyUnauthorized } from './auth/authToken'
import { useIsAdmin } from './auth/useIsAdmin'
import { CallbackPage } from './auth/CallbackPage'

const AddBookPage = lazy(() => import('./features/add-book/AddBookPage').then((m) => ({ default: m.AddBookPage })))
const BookPage = lazy(() => import('./features/book/BookPage').then((m) => ({ default: m.BookPage })))
const ChatPage = lazy(() => import('./features/chat/ChatPage').then((m) => ({ default: m.ChatPage })))

function App() {
  const auth = useAuth()
  // Set synchronously during render, not in an effect: useIsAdmin() below fires its /me
  // request as soon as auth.isAuthenticated flips true, and effects run in hook-call order —
  // an effect here would race that fetch and lose, sending the request with no token.
  setAccessToken(auth.user?.access_token ?? null)
  const isAdmin = useIsAdmin()

  useEffect(() => {
    setUnauthorizedHandler(() => auth.signinRedirect())

    // react-oidc-context already subscribes to addSilentRenewError itself and surfaces it as
    // auth.error — a transient renewal blip (network hiccup, Cognito rate limit) does NOT clear
    // auth.isAuthenticated, so we only log it here; the render guard below keeps the app usable
    // on the still-valid token instead of treating this the same as a real sign-in failure.
    const unsubscribeRenewError = auth.events.addSilentRenewError((error) => {
      console.error('[auth] silent token renew failed; keeping current session until it expires', error)
    })
    // Renewal (via refresh token, or the timer itself) can lag behind actual expiry — e.g. a
    // backgrounded tab's renewal timer gets throttled by the browser. Redirect proactively
    // instead of waiting for the next API call to 401.
    const unsubscribeExpired = auth.events.addAccessTokenExpired(() => {
      console.warn('[auth] access token expired; redirecting to sign in')
      notifyUnauthorized()
    })

    return () => {
      setUnauthorizedHandler(null)
      unsubscribeRenewError()
      unsubscribeExpired()
    }
  }, [auth])

  if (auth.isLoading) {
    return <CenteredMessage><p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Loading…</p></CenteredMessage>
  }

  // auth.error also fires for renewSilent failures, which don't clear isAuthenticated (see the
  // effect above) — only treat genuine sign-in/sign-out failures as fatal to the whole app.
  const isRenewError = auth.error?.source === 'renewSilent'

  if (auth.error && !isRenewError) {
    return (
      <CenteredMessage>
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-rust">Sign-in failed: {auth.error.message}</p>
          <button
            onClick={() => auth.signinRedirect()}
            className="rounded-sm border border-primary bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-primary-dim"
          >
            Try again
          </button>
        </div>
      </CenteredMessage>
    )
  }

  if (!auth.isAuthenticated) {
    return (
      <CenteredMessage>
        <button
          onClick={() => auth.signinRedirect()}
          className="rounded-sm border border-primary bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-primary-dim"
        >
          Sign in
        </button>
      </CenteredMessage>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route
          path="/add"
          element={isAdmin ? <Suspense fallback={null}><AddBookPage /></Suspense> : <Navigate to="/" replace />}
        />
        <Route path="/books/:id" element={<Suspense fallback={null}><BookPage /></Suspense>} />
        <Route path="/chat" element={<Suspense fallback={null}><ChatPage /></Suspense>} />
        <Route path="/callback" element={<CallbackPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
