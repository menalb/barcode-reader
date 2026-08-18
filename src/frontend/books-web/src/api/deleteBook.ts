import { apiDelete } from './client'

export function deleteBook(id: string): Promise<void> {
  return apiDelete(`/books/${id}`)
}
