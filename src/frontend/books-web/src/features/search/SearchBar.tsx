interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  isSearching: boolean
}

export function SearchBar({ value, onChange, isSearching }: SearchBarProps) {
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="inline-block rounded-t-sm border border-b-0 border-primary-dim/60 bg-surface px-3 py-1 font-mono text-xs tracking-[0.2em] text-primary uppercase">
        Search
      </div>
      <div className="flex items-center rounded-tl-none rounded-sm border border-primary-dim/60 bg-surface px-4 py-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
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
