import { useState } from 'react'
import { ApiError } from '../../api/client'
import type { BarcodeLookupResult, StoreNewBookRequest } from '../../api/types'
import { BookFormFields, toDateOnly, type BookFormValue } from '../../components/BookFormFields'
import { useStoreBook } from './useStoreBook'

interface AddBookFormProps {
  initial?: BarcodeLookupResult
  onSaved: () => void
}

function toFormValue(initial?: BarcodeLookupResult): BookFormValue {
  return {
    title: initial?.title ?? '',
    subTitle: initial?.subTitle ?? '',
    authors: initial?.authors?.map((a) => a.name) ?? [],
    categories: initial?.categories?.map((c) => c.name) ?? [],
    publisher: initial?.publisher ?? '',
    publishedDate: toDateOnly(initial?.publishedDate),
    language: initial?.language ?? '',
    isbn: initial?.isbn ?? '',
    description: initial?.description ?? '',
  }
}

export function AddBookForm({ initial, onSaved }: AddBookFormProps) {
  const [value, setValue] = useState<BookFormValue>(() => toFormValue(initial))

  function patch(next: Partial<BookFormValue>) {
    setValue((prev) => ({ ...prev, ...next }))
  }

  const { mutate, status, error, reset } = useStoreBook()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const payload: StoreNewBookRequest = {
      title: value.title,
      subTitle: value.subTitle || null,
      description: value.description || null,
      link: initial?.link ?? null,
      language: value.language,
      publishedDate: value.publishedDate || null,
      isbn: value.isbn,
      publisher: value.publisher || null,
      authors: value.authors.map((name) => ({ name })),
      categories: value.categories.map((name) => ({ name })),
      identifiers: initial?.identifiers ?? null,
      images: initial?.images ?? null,
    }
    mutate(payload, { onSuccess: onSaved })
  }

  const isConflict = error instanceof ApiError && error.status === 409

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-10 max-w-2xl rounded-sm border border-primary-dim/60 bg-surface p-6">
      <div className="flex items-start justify-between gap-4 border-b border-dashed border-surface-raised pb-4">
        <h2 className="font-display text-2xl text-paper">Add to catalogue</h2>
        {initial?.images?.thumbnail && (
          <img src={initial.images.thumbnail} alt="" className="h-24 w-16 flex-none rotate-2 object-cover shadow-md" />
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
          {status === 'pending' ? 'Saving…' : 'Save book'}
        </button>

        {status === 'error' && isConflict && <p className="text-sm text-sage">Already in your catalogue.</p>}
        {status === 'error' && !isConflict && (
          <p className="text-sm text-rust">
            Couldn't save that book. <button type="button" onClick={() => reset()} className="underline">Try again</button>
          </p>
        )}
      </div>
    </form>
  )
}
