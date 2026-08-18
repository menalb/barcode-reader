import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchBar } from './SearchBar'
import { SearchResults } from './SearchResults'
import { useSearchBooks } from './useSearchBooks'

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''

  const [query, setQuery] = useState(urlQuery)
  const lastSyncedQuery = useRef(urlQuery)

  const { data, isPending, isError, error, isFetching, enabled, debouncedQuery, refetch } = useSearchBooks(query)

  // Once typing settles, push the committed query into the URL (shareable/bookmarkable, back/forward works).
  useEffect(() => {
    if (debouncedQuery === lastSyncedQuery.current) return
    lastSyncedQuery.current = debouncedQuery
    setSearchParams(debouncedQuery ? { q: debouncedQuery } : {}, { replace: true })
  }, [debouncedQuery, setSearchParams])

  // Reflect external navigation (back/forward, a pasted/shared link) back into the input.
  useEffect(() => {
    if (urlQuery === lastSyncedQuery.current) return
    lastSyncedQuery.current = urlQuery
    setQuery(urlQuery)
  }, [urlQuery])

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-10">
      <header className="mb-10 text-center">
        <h1 className="font-display text-4xl text-paper">Your books, by meaning</h1>
      </header>

      <SearchBar value={query} onChange={setQuery} isSearching={enabled && isFetching} />

      <SearchResults
        enabled={enabled}
        isPending={enabled && isPending}
        isError={enabled && isError}
        error={error}
        data={data}
        query={debouncedQuery}
        onRetry={() => refetch()}
      />
    </main>
  )
}
