import { apiPost } from './client'
import type { BookEntity, StoreNewBookRequest } from './types'

export function storeBook(payload: StoreNewBookRequest): Promise<BookEntity> {
  return apiPost<BookEntity>('/books', payload)
}
