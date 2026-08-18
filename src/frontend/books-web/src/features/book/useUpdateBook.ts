import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateBook } from '../../api/updateBook'
import type { BookBase } from '../../api/types'

export function useUpdateBook(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: BookBase) => updateBook(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book', id] })
    },
  })
}
