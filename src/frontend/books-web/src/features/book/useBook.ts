import { useQuery } from '@tanstack/react-query'
import { getBook } from '../../api/getBook'

export function useBook(id: string) {
  return useQuery({
    queryKey: ['book', id],
    queryFn: () => getBook(id),
  })
}
