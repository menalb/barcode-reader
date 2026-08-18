import { useQuery } from '@tanstack/react-query'
import { lookupBarcode } from '../../api/barcodeLookup'

export function useLookupBarcode(isbn: string | undefined) {
  return useQuery({
    queryKey: ['barcode-lookup', isbn],
    queryFn: () => lookupBarcode(isbn!),
    enabled: !!isbn,
  })
}
