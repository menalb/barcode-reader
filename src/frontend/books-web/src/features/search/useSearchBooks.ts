import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { searchBooks } from '../../api/books'

const MIN_QUERY_LENGTH = 3
const DEBOUNCE_MS = 300

function useDebouncedValue(value: string, delayMs: number): string {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}

export function useSearchBooks(query: string) {
  const debouncedQuery = useDebouncedValue(query.trim(), DEBOUNCE_MS)
  const enabled = debouncedQuery.length >= MIN_QUERY_LENGTH

  const result = useQuery({
    queryKey: ['books-search', debouncedQuery],
    queryFn: () => searchBooks(debouncedQuery),
    enabled,
    placeholderData: keepPreviousData,
  })

  return { ...result, enabled, debouncedQuery }
}
