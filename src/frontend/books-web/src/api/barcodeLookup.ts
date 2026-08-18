import { apiGet } from './client'
import type { BarcodeLookupResult } from './types'

export function lookupBarcode(isbn: string): Promise<BarcodeLookupResult[]> {
  return apiGet<BarcodeLookupResult[]>('/books/lookup', { barcode: isbn })
}
