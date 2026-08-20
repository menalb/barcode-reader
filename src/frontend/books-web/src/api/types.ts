export interface SemanticSearchResult {
  id: string
  title: string
  subTitle?: string | null
  description?: string | null
  authors?: string[] | null
  categories?: string[] | null
}

export interface AuthorInfo {
  name: string
}

export interface CategoryInfo {
  name: string
}

export interface BookIdentifier {
  type: string
  value: string
}

export interface BookImages {
  thumbnail?: string | null
  smallThumbnail?: string | null
}

export interface BookBase {
  title: string
  subTitle?: string | null
  description?: string | null
  link?: string | null
  language: string
  publishedDate?: string | null
  isbn: string
  publisher?: string | null
  authors?: AuthorInfo[] | null
  categories?: CategoryInfo[] | null
  identifiers?: BookIdentifier[] | null
  images?: BookImages | null
}

export interface BarcodeLookupResult extends BookBase {
  id: string
}

export interface BookEntity extends BookBase {
  id: string
}

export type StoreNewBookRequest = BookBase
