import { ApiError } from '../../api/client'
import type { SemanticSearchResult } from '../../api/types'
import { BookResultCard } from './BookResultCard'

interface SearchResultsProps {
  enabled: boolean
  isPending: boolean
  isError: boolean
  error: unknown
  data: SemanticSearchResult[] | undefined
  query: string
  onRetry: () => void
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') return "Couldn't reach the catalogue. Check your connection and try again."
    if (error.kind === 'server') return 'The catalogue had trouble with that search. Try again in a moment.'
    return error.message || 'That search could not be completed.'
  }
  return "Couldn't reach the catalogue. Check your connection and try again."
}

export function SearchResults({ enabled, isPending, isError, error, data, query, onRetry }: SearchResultsProps) {
  if (!enabled) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center">
        <p className="font-display text-2xl text-paper">What are you looking for?</p>
        <p className="mt-2 text-sm text-muted">
          Search your shelf by meaning — a theme, a plot, a half-remembered phrase.
        </p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center">
        <p className="text-sm text-rust">{errorMessage(error)}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-sm border border-primary-dim px-4 py-2 font-mono text-xs uppercase tracking-widest text-primary transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
        >
          Retry
        </button>
      </div>
    )
  }

  if (isPending) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Searching…</p>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center">
        <p className="text-sm text-paper">No matches for &ldquo;{query}&rdquo;.</p>
        <p className="mt-2 text-sm text-muted">Try describing the book differently.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto mt-12 grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
      {data.map((book, index) => (
        <BookResultCard key={book.id} book={book} rank={index + 1} />
      ))}
    </div>
  )
}
