import { apiGet } from './client'
import type { SemanticSearchResult } from './types'

export function searchBooks(query: string, limit = 10): Promise<SemanticSearchResult[]> {
  return apiGet<SemanticSearchResult[]>('/books/search', { query, limit })
}
