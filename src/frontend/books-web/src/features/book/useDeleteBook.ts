import { useMutation } from '@tanstack/react-query'
import { deleteBook } from '../../api/deleteBook'

export function useDeleteBook() {
  return useMutation({
    mutationFn: (id: string) => deleteBook(id),
  })
}
