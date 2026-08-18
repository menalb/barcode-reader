import { NavLink } from 'react-router-dom'

const tabBase =
  'rounded-t-sm border border-b-0 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors'
const tabActive = 'border-brass-dim/60 bg-surface text-brass'
const tabInactive = 'border-transparent text-muted hover:text-paper'

export function NavBar() {
  return (
    <nav className="mx-auto flex max-w-6xl gap-1 px-6 pt-8">
      <NavLink to="/" end className={({ isActive }) => `${tabBase} ${isActive ? tabActive : tabInactive}`}>
        Search
      </NavLink>
      <NavLink to="/add" className={({ isActive }) => `${tabBase} ${isActive ? tabActive : tabInactive}`}>
        Add a book
      </NavLink>
    </nav>
  )
}
