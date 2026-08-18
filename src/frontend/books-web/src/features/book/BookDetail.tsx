import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { BookEntity } from '../../api/types'
import { useDeleteBook } from './useDeleteBook'

interface BookDetailProps {
  book: BookEntity
  onEdit: () => void
}

function Pill({ children }: { children: string }) {
  return (
    <span className="rounded-sm border border-primary-dim/60 bg-ink px-2 py-0.5 text-sm text-paper">{children}</span>
  )
}

export function BookDetail({ book, onEdit }: BookDetailProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const { mutate: remove, status } = useDeleteBook()
  const navigate = useNavigate()

  const colophon = [book.publisher, book.publishedDate, book.language, book.isbn].filter(Boolean).join(' · ')

  return (
    <div className="mx-auto max-w-2xl rounded-sm border border-primary-dim/60 bg-surface p-6">
      <div className="flex items-start justify-between gap-6 border-b border-dashed border-surface-raised pb-5">
        <div>
          <h1 className="font-display text-3xl text-paper">{book.title}</h1>
          {book.subTitle && <p className="mt-1 font-display text-lg italic text-muted">{book.subTitle}</p>}
        </div>
        {book.images?.thumbnail && (
          <img
            src={book.images.thumbnail}
            alt=""
            className="h-40 w-28 flex-none rotate-2 object-cover shadow-md"
          />
        )}
      </div>

      <div className="mt-5 space-y-4">
        {book.authors && book.authors.length > 0 && (
          <div>
            <span className="block font-mono text-xs uppercase tracking-widest text-muted">Authors</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {book.authors.map((a) => (
                <Pill key={a.name}>{a.name}</Pill>
              ))}
            </div>
          </div>
        )}

        {book.categories && book.categories.length > 0 && (
          <div>
            <span className="block font-mono text-xs uppercase tracking-widest text-muted">Categories</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {book.categories.map((c) => (
                <Pill key={c.name}>{c.name}</Pill>
              ))}
            </div>
          </div>
        )}

        {colophon && <p className="font-mono text-xs text-muted">{colophon}</p>}

        {book.description && <p className="text-sm leading-relaxed text-paper">{book.description}</p>}
      </div>

      <div className="mt-6 flex items-center gap-4">
        {!confirmingDelete && (
          <>
            <button
              type="button"
              onClick={onEdit}
              className="rounded-sm border border-primary-dim px-5 py-2 font-mono text-xs uppercase tracking-widest text-primary transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-sm border border-rust/60 px-5 py-2 font-mono text-xs uppercase tracking-widest text-rust transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-rust"
            >
              Delete
            </button>
          </>
        )}

        {confirmingDelete && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-rust">Delete this book?</span>
            <button
              type="button"
              disabled={status === 'pending'}
              onClick={() => remove(book.id, { onSuccess: () => navigate('/') })}
              className="rounded-sm border border-rust px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-rust transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-rust disabled:opacity-50"
            >
              {status === 'pending' ? 'Deleting…' : 'Confirm'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="rounded-sm border border-surface-raised px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
