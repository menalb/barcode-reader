interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  isSearching: boolean
}

export function SearchBar({ value, onChange, isSearching }: SearchBarProps) {
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="group flex items-center gap-3 rounded-sm border border-primary-dim/60 bg-surface px-4 py-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-4 w-4 flex-none text-muted transition-colors group-focus-within:text-primary"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="M17 17l-4-4" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          autoFocus
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="a theme, a plot, a half-remembered phrase…"
          aria-label="Search your books by meaning"
          className="w-full bg-transparent font-body text-base text-paper placeholder:text-muted focus:outline-none"
        />
        <span
          aria-hidden={!isSearching}
          className={`font-mono text-xs text-muted transition-opacity ${isSearching ? 'opacity-100' : 'opacity-0'}`}
        >
          Searching…
        </span>
      </div>
    </div>
  )
}
