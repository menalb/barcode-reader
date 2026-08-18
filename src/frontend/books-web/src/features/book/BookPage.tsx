import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { BookDetail } from './BookDetail'
import { EditBookForm } from './EditBookForm'
import { useBook } from './useBook'

export function BookPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const backTo = (location.state as { from?: string } | null)?.from ?? '/'
  const { data: book, isPending, isError, error, refetch } = useBook(id!)
  const [mode, setMode] = useState<'view' | 'edit'>('view')

  const backLink = (
    <Link
      to={backTo}
      className="mb-6 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-paper"
    >
      ← Back to search
    </Link>
  )

  if (isPending) {
    return (
      <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Loading…</p>
      </main>
    )
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-10 text-center">
        <div className="text-left">{backLink}</div>
        {notFound ? (
          <p className="text-sm text-paper">This book isn't in your catalogue anymore.</p>
        ) : (
          <>
            <p className="text-sm text-rust">Couldn't reach the catalogue. Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-sm border border-primary-dim px-4 py-2 font-mono text-xs uppercase tracking-widest text-primary hover:bg-surface-raised"
            >
              Retry
            </button>
          </>
        )}
      </main>
    )
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-10">
      {backLink}
      {mode === 'edit' ? (
        <EditBookForm book={book} onSaved={() => setMode('view')} onCancel={() => setMode('view')} />
      ) : (
        <BookDetail book={book} onEdit={() => setMode('edit')} />
      )}
    </main>
  )
}
