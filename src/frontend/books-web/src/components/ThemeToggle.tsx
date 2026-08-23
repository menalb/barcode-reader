import { useTheme } from '../theme/useTheme'

const buttonClass =
  'rounded-sm border border-surface-raised px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:border-primary-dim/60 hover:text-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-primary'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const target = theme === 'dark' ? 'light' : 'dark'

  return (
    <button onClick={toggleTheme} className={buttonClass} aria-label={`Switch to ${target} theme`}>
      {target}
    </button>
  )
}
