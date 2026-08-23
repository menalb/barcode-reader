import { useState } from 'react'

interface TagInputProps {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export function TagInput({ label, values, onChange, placeholder }: TagInputProps) {
  const [draft, setDraft] = useState('')

  function commit(raw: string) {
    const names = raw
      .split(',')
      .map((s) => s.trim())
      .filter((name) => name && !values.includes(name))
    if (names.length > 0) onChange([...values, ...names])
    setDraft('')
  }

  function removeAt(index: number) {
    onChange(values.filter((_, i) => i !== index))
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      commit(draft)
      return
    }
    if (event.key === 'Backspace' && draft === '' && values.length > 0) {
      removeAt(values.length - 1)
    }
  }

  return (
    <label className="block">
      <span className="block font-mono text-xs uppercase tracking-widest text-muted">{label}</span>
      <div className="mt-1 flex w-full flex-wrap items-center gap-1.5 rounded-sm border border-surface-raised bg-canvas px-3 py-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
        {values.map((value, index) => (
          <span
            key={value}
            className="flex items-center gap-1 rounded-sm border border-primary-dim/60 bg-surface px-2 py-0.5 text-sm text-paper"
          >
            {value}
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label={`Remove ${value}`}
              className="text-muted hover:text-rust focus:outline-none focus-visible:text-rust"
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => commit(draft)}
          placeholder={values.length === 0 ? placeholder : undefined}
          className="min-w-[8ch] flex-1 bg-transparent text-sm text-paper placeholder:text-muted focus:outline-none"
        />
      </div>
    </label>
  )
}
