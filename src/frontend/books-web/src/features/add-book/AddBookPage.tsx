import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import type { BarcodeLookupResult } from '../../api/types'
import { BarcodeScanner } from '../scan/BarcodeScanner'
import { ManualIsbnInput } from '../scan/ManualIsbnInput'
import { AddBookForm } from './AddBookForm'
import { MatchPicker } from './MatchPicker'
import { useLookupBarcode } from './useLookupBarcode'

export function AddBookPage() {
  const [barcode, setBarcode] = useState<string>()
  const [pickedMatch, setPickedMatch] = useState<BarcodeLookupResult>()
  const [manualOverride, setManualOverride] = useState(false)
  const [saved, setSaved] = useState(false)

  const lookup = useLookupBarcode(manualOverride ? undefined : barcode)

  // The form collapses to a short confirmation on save; without this the
  // page can stay scrolled past the top of the (now much shorter) content.
  useEffect(() => {
    if (saved) window.scrollTo({ top: 0 })
  }, [saved])

  function reset() {
    setBarcode(undefined)
    setPickedMatch(undefined)
    setManualOverride(false)
    setSaved(false)
  }

  if (saved) {
    return (
      <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-16 text-center">
        <p className="font-display text-2xl text-paper">Added to your catalogue.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-sm border border-primary-dim px-5 py-2 font-mono text-xs uppercase tracking-widest text-primary transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
        >
          Scan another
        </button>
      </main>
    )
  }

  const matches = lookup.data ?? []
  const manualFallback: BarcodeLookupResult = { id: '', title: '', isbn: barcode ?? '', language: '' }
  const formInitial: BarcodeLookupResult | undefined =
    pickedMatch ??
    (matches.length === 1 ? matches[0] : undefined) ??
    (manualOverride || (barcode !== undefined && lookup.isSuccess && matches.length === 0)
      ? manualFallback
      : undefined)
  const showPicker = !formInitial && matches.length > 1

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pb-16 pt-10">
      <header className="mb-10 text-center">
        <h1 className="font-display text-4xl text-paper">Add a book</h1>
        <p className="mt-2 text-sm text-muted">Scan the barcode, or type the ISBN.</p>
      </header>

      {barcode === undefined && !manualOverride && (
        <>
          <BarcodeScanner onDecoded={setBarcode} />
          <ManualIsbnInput onSubmit={setBarcode} />
          <p className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setManualOverride(true)}
              className="font-mono text-xs uppercase tracking-widest text-muted underline hover:text-paper"
            >
              Skip lookup, enter details manually
            </button>
          </p>
        </>
      )}

      {barcode !== undefined && !manualOverride && lookup.isPending && (
        <p className="mt-10 text-center font-mono text-xs uppercase tracking-widest text-muted">
          Looking up {barcode}…
        </p>
      )}

      {barcode !== undefined && !manualOverride && lookup.isError && (
        <div className="mx-auto mt-10 max-w-md text-center">
          <p className="text-sm text-rust">
            {lookup.error instanceof ApiError && lookup.error.kind === 'network'
              ? "Couldn't reach the catalogue. Check your connection and try again."
              : "Couldn't look that ISBN up. Try again, or enter the details yourself."}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => lookup.refetch()}
              className="rounded-sm border border-primary-dim px-4 py-2 font-mono text-xs uppercase tracking-widest text-primary hover:bg-surface-raised"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setManualOverride(true)}
              className="rounded-sm border border-surface-raised px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-paper"
            >
              Enter manually
            </button>
          </div>
        </div>
      )}

      {barcode !== undefined && !manualOverride && lookup.isSuccess && matches.length === 0 && (
        <p className="mt-10 text-center text-sm text-muted">No match found for {barcode}. Add it below.</p>
      )}

      {showPicker && <MatchPicker matches={matches} onPick={setPickedMatch} />}

      {formInitial && (
        <AddBookForm key={formInitial.id || formInitial.isbn || 'manual'} initial={formInitial} onSaved={() => setSaved(true)} />
      )}
    </main>
  )
}
