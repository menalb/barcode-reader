import { apiGet } from './client'
import type { BookEntity } from './types'

export function getBook(id: string): Promise<BookEntity> {
  return apiGet<BookEntity>(`/books/${id}`)
}
