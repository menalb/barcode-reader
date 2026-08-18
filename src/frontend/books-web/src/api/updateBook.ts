import { apiPut } from './client'
import type { BookBase } from './types'

export function updateBook(id: string, payload: BookBase): Promise<void> {
  return apiPut(`/books/${id}`, payload)
}
