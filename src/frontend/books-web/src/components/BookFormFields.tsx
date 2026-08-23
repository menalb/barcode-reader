import { TagInput } from './TagInput'

export function toDateOnly(value?: string | null): string {
  return value?.split('T')[0] ?? ''
}

export interface BookFormValue {
  title: string
  subTitle: string
  authors: string[]
  categories: string[]
  publisher: string
  publishedDate: string
  language: string
  isbn: string
  description: string
}

interface BookFormFieldsProps {
  value: BookFormValue
  onChange: (patch: Partial<BookFormValue>) => void
}

const labelClass = 'block font-mono text-xs uppercase tracking-widest text-muted'
const inputClass =
  'mt-1 w-full rounded-sm border border-surface-raised bg-canvas px-3 py-2 text-sm text-paper placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'

export function BookFormFields({ value, onChange }: BookFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className={labelClass}>Title</span>
        <input
          required
          value={value.title}
          onChange={(e) => onChange({ title: e.target.value })}
          className={inputClass}
        />
      </label>

      <label className="sm:col-span-2">
        <span className={labelClass}>Subtitle</span>
        <input
          value={value.subTitle}
          onChange={(e) => onChange({ subTitle: e.target.value })}
          className={inputClass}
        />
      </label>

      <TagInput
        label="Authors"
        values={value.authors}
        onChange={(authors) => onChange({ authors })}
        placeholder="add an author…"
      />

      <TagInput
        label="Categories"
        values={value.categories}
        onChange={(categories) => onChange({ categories })}
        placeholder="add a category…"
      />

      <label>
        <span className={labelClass}>Publisher</span>
        <input
          value={value.publisher}
          onChange={(e) => onChange({ publisher: e.target.value })}
          className={inputClass}
        />
      </label>

      <label>
        <span className={labelClass}>Published</span>
        <input
          value={value.publishedDate}
          onChange={(e) => onChange({ publishedDate: e.target.value })}
          className={inputClass}
        />
      </label>

      <label>
        <span className={labelClass}>Language</span>
        <input
          value={value.language}
          onChange={(e) => onChange({ language: e.target.value })}
          className={inputClass}
        />
      </label>

      <label>
        <span className={labelClass}>ISBN</span>
        <input
          required
          value={value.isbn}
          onChange={(e) => onChange({ isbn: e.target.value })}
          className={`${inputClass} font-mono`}
        />
      </label>

      <label className="sm:col-span-2">
        <span className={labelClass}>Description</span>
        <textarea
          value={value.description}
          onChange={(e) => onChange({ description: e.target.value })}
          rows={4}
          className={inputClass}
        />
      </label>
    </div>
  )
}
