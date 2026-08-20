import { Link, useLocation } from 'react-router-dom'
import { Pill } from '../../components/Pill'
import type { SemanticSearchResult } from '../../api/types'

interface BookResultCardProps {
  book: SemanticSearchResult
  rank: number
}

function formatAuthors(authors?: string[] | null): string | null {
  if (!authors || authors.length === 0) return null
  if (authors.length === 1) return authors[0]
  if (authors.length === 2) return `${authors[0]} & ${authors[1]}`
  return `${authors[0]} & ${authors.length - 1} others`
}

export function BookResultCard({ book, rank }: BookResultCardProps) {
  const authors = formatAuthors(book.authors)
  const location = useLocation()

  return (
    <Link
      to={`/books/${book.id}`}
      state={{ from: location.pathname + location.search }}
      className="flex flex-col rounded-sm border border-surface-raised bg-surface p-5 transition-colors hover:border-primary-dim focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
    >
      <div className="mb-3 flex items-center justify-between border-b border-dashed border-surface-raised pb-3">
        <span className="font-mono text-xs tracking-widest text-primary">
          No. {String(rank).padStart(2, '0')}
        </span>
        {authors && (
          <span className="truncate pl-3 font-mono text-xs text-muted" title={authors}>
            {authors}
          </span>
        )}
      </div>

      <h3 className="font-display text-lg leading-snug text-paper">{book.title}</h3>
      {book.subTitle && <p className="mt-1 font-display text-sm italic text-muted">{book.subTitle}</p>}

      {book.categories && book.categories.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {book.categories.map((category) => (
            <Pill key={category} small>
              {category}
            </Pill>
          ))}
        </div>
      )}

      {book.description && (
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted">{book.description}</p>
      )}
    </Link>
  )
}
