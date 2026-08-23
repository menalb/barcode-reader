import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { NavBar } from './components/NavBar'
import { SearchPage } from './features/search/SearchPage'
import { setAccessToken, setUnauthorizedHandler } from './auth/authToken'
import { useIsAdmin } from './auth/useIsAdmin'

const AddBookPage = lazy(() => import('./features/add-book/AddBookPage').then((m) => ({ default: m.AddBookPage })))
const BookPage = lazy(() => import('./features/book/BookPage').then((m) => ({ default: m.BookPage })))
const ChatPage = lazy(() => import('./features/chat/ChatPage').then((m) => ({ default: m.ChatPage })))

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen items-center justify-center px-6 text-center">{children}</div>
}

function App() {
  const auth = useAuth()
  // Set synchronously during render, not in an effect: useIsAdmin() below fires its /me
  // request as soon as auth.isAuthenticated flips true, and effects run in hook-call order —
  // an effect here would race that fetch and lose, sending the request with no token.
  setAccessToken(auth.user?.access_token ?? null)
  const isAdmin = useIsAdmin()

  useEffect(() => {
    setUnauthorizedHandler(() => auth.signinRedirect())
    return () => setUnauthorizedHandler(null)
  }, [auth])

  if (auth.isLoading) {
    return <CenteredMessage><p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Loading…</p></CenteredMessage>
  }

  if (auth.error) {
    return (
      <CenteredMessage>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-rust">Sign-in failed: {auth.error.message}</p>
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
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route
          path="/add"
          element={isAdmin ? <Suspense fallback={null}><AddBookPage /></Suspense> : <Navigate to="/" replace />}
        />
        <Route path="/books/:id" element={<Suspense fallback={null}><BookPage /></Suspense>} />
        <Route path="/chat" element={<Suspense fallback={null}><ChatPage /></Suspense>} />
      </Routes>
    </>
  )
}

export default App
