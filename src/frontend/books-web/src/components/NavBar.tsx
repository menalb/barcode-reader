import { NavLink } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { cognitoSignOutUrl } from '../auth/oidcConfig'
import { useIsAdmin } from '../auth/useIsAdmin'
import { ThemeToggle } from './ThemeToggle'

const linkBase =
  'rounded-sm border px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-primary'
const linkActive = 'border-primary bg-primary text-ink'
const linkInactive = 'border-surface-raised text-muted hover:border-primary-dim/60 hover:text-paper'

export function NavBar() {
  const auth = useAuth()
  const isAdmin = useIsAdmin()

  function signOut() {
    void auth.removeUser().finally(() => {
      window.location.href = cognitoSignOutUrl()
    })
  }

  return (
    <nav className="mx-auto flex max-w-6xl items-center gap-2 px-6 pt-8">
      <NavLink to="/" end className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}>
        Search
      </NavLink>
      <NavLink to="/chat" className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}>
        Chat
      </NavLink>
      {isAdmin && (
        <NavLink to="/add" className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}>
          Add a book
        </NavLink>
      )}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <button onClick={signOut} className={`${linkBase} ${linkInactive}`}>
          Sign out
        </button>
      </div>
    </nav>
  )
}
