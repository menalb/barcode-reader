import { useMutation } from '@tanstack/react-query'
import { storeBook } from '../../api/storeBook'

export function useStoreBook() {
  return useMutation({
    mutationFn: storeBook,
  })
}
