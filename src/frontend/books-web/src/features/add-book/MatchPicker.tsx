import type { BarcodeLookupResult } from '../../api/types'

interface MatchPickerProps {
  matches: BarcodeLookupResult[]
  onPick: (match: BarcodeLookupResult) => void
}

export function MatchPicker({ matches, onPick }: MatchPickerProps) {
  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <p className="mb-4 text-center text-sm text-muted">
        Found {matches.length} possible matches. Pick the right one.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {matches.map((match) => (
          <button
            key={match.id}
            type="button"
            onClick={() => onPick(match)}
            className="flex gap-3 rounded-sm border border-surface-raised bg-surface p-4 text-left transition-colors hover:border-primary-dim focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            {match.images?.smallThumbnail && (
              <img src={match.images.smallThumbnail} alt="" className="h-20 w-14 flex-none object-cover" />
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-base text-paper">{match.title}</p>
              {match.authors && match.authors.length > 0 && (
                <p className="mt-1 truncate font-mono text-xs text-muted">
                  {match.authors.map((a) => a.name).join(', ')}
                </p>
              )}
              {match.publishedDate && <p className="mt-1 text-xs text-muted">{match.publishedDate.slice(0, 4)}</p>}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
