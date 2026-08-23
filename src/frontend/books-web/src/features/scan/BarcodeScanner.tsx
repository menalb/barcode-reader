import { useBarcodeScanner } from './useBarcodeScanner'

interface BarcodeScannerProps {
  onDecoded: (value: string) => void
}

export function BarcodeScanner({ onDecoded }: BarcodeScannerProps) {
  const { videoRef, status } = useBarcodeScanner(onDecoded)

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-primary-dim/60 bg-surface">
        <video ref={videoRef} muted autoPlay playsInline className="h-full w-full object-cover" />

        {status === 'scanning' && (
          <div
            aria-hidden
            className="absolute inset-x-0 h-px bg-primary shadow-[0_0_8px_2px_rgba(253,126,20,0.6)] animate-[scan-sweep_2.4s_ease-in-out_infinite]"
          />
        )}

        {status === 'starting' && (
          <div className="absolute inset-0 flex items-center justify-center bg-canvas/80">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Starting camera…</p>
          </div>
        )}

        {(status === 'denied' || status === 'error') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-canvas/95 px-6 text-center">
            <p className="text-sm text-paper">
              {status === 'denied' ? 'Camera access is off.' : "Couldn't start the camera."}
            </p>
            <p className="text-sm text-muted">Enter the ISBN below instead.</p>
          </div>
        )}
      </div>
    </div>
  )
}
