import { useState } from 'react'

interface ManualIsbnInputProps {
  onSubmit: (isbn: string) => void
}

export function ManualIsbnInput({ onSubmit }: ManualIsbnInputProps) {
  const [value, setValue] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = value.trim()
    if (trimmed) onSubmit(trimmed)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-6 flex w-full max-w-md gap-2">
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="or type the ISBN"
        aria-label="Enter ISBN manually"
        className="w-full rounded-sm border border-surface-raised bg-surface px-4 py-2 font-mono text-sm text-paper placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
      <button
        type="submit"
        className="rounded-sm border border-primary-dim px-4 py-2 font-mono text-xs uppercase tracking-widest text-primary transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
      >
        Look up
      </button>
    </form>
  )
}
