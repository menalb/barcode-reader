import { NavLink } from 'react-router-dom'

const linkBase =
  'rounded-sm border px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-primary'
const linkActive = 'border-primary bg-primary text-ink'
const linkInactive = 'border-surface-raised text-muted hover:border-primary-dim/60 hover:text-paper'

export function NavBar() {
  return (
    <nav className="mx-auto flex max-w-6xl gap-2 px-6 pt-8">
      <NavLink to="/" end className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}>
        Search
      </NavLink>
      <NavLink to="/add" className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}>
        Add a book
      </NavLink>
    </nav>
  )
}
