import { useState } from 'react'
import type { BookBase, BookEntity } from '../../api/types'
import { BookFormFields, toDateOnly, type BookFormValue } from '../../components/BookFormFields'
import { useUpdateBook } from './useUpdateBook'

interface EditBookFormProps {
  book: BookEntity
  onSaved: () => void
  onCancel: () => void
}

function toFormValue(book: BookEntity): BookFormValue {
  return {
    title: book.title,
    subTitle: book.subTitle ?? '',
    authors: book.authors?.map((a) => a.name) ?? [],
    categories: book.categories?.map((c) => c.name) ?? [],
    publisher: book.publisher ?? '',
    publishedDate: toDateOnly(book.publishedDate),
    language: book.language,
    isbn: book.isbn,
    description: book.description ?? '',
  }
}

export function EditBookForm({ book, onSaved, onCancel }: EditBookFormProps) {
  const [value, setValue] = useState<BookFormValue>(() => toFormValue(book))

  function patch(next: Partial<BookFormValue>) {
    setValue((prev) => ({ ...prev, ...next }))
  }

  const { mutate, status } = useUpdateBook(book.id)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const payload: BookBase = {
      title: value.title,
      subTitle: value.subTitle || null,
      description: value.description || null,
      link: book.link ?? null,
      language: value.language,
      publishedDate: value.publishedDate || null,
      isbn: value.isbn,
      publisher: value.publisher || null,
      authors: value.authors.map((name) => ({ name })),
      categories: value.categories.map((name) => ({ name })),
      identifiers: book.identifiers ?? null,
      images: book.images ?? null,
    }
    mutate(payload, { onSuccess: onSaved })
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl rounded-sm border border-primary-dim/60 bg-surface p-6">
      <div className="flex items-start justify-between gap-4 border-b border-dashed border-surface-raised pb-4">
        <h2 className="font-display text-2xl text-paper">Edit book</h2>
        {book.images?.thumbnail && (
          <img src={book.images.thumbnail} alt="" className="h-24 w-16 flex-none rotate-2 object-cover shadow-md" />
        )}
      </div>

      <div className="mt-5">
        <BookFormFields value={value} onChange={patch} />
      </div>

      <div className="mt-6 flex items-center gap-4">
        <button
          type="submit"
          disabled={status === 'pending'}
          className="rounded-sm border border-primary-dim px-5 py-2 font-mono text-xs uppercase tracking-widest text-primary transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:opacity-50"
        >
          {status === 'pending' ? 'Saving…' : 'Save changes'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-sm border border-surface-raised px-5 py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
        >
          Cancel
        </button>

        {status === 'error' && (
          <p className="text-sm text-rust">Couldn't save changes. Try again.</p>
        )}
      </div>
    </form>
  )
}
