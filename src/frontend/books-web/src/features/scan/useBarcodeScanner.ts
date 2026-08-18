import { BarcodeFormat, DecodeHintType, NotFoundException } from '@zxing/library'
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { useEffect, useRef, useState } from 'react'

export type ScannerStatus = 'starting' | 'scanning' | 'denied' | 'error'

const hints = new Map()
hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A])

export function useBarcodeScanner(onDecoded: (value: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<ScannerStatus>('starting')
  const onDecodedRef = useRef(onDecoded)
  onDecodedRef.current = onDecoded

  useEffect(() => {
    const reader = new BrowserMultiFormatReader(hints)
    let stream: MediaStream | undefined
    let controls: IScannerControls | undefined
    let cancelled = false

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        })
      } catch {
        if (!cancelled) setStatus('denied')
        return
      }

      if (cancelled || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      try {
        controls = await reader.decodeFromStream(stream, videoRef.current, (result, error) => {
          if (result) {
            onDecodedRef.current(result.getText())
            return
          }
          if (error && !(error instanceof NotFoundException)) {
            setStatus('error')
          }
        })
        if (!cancelled) setStatus('scanning')
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    void start()

    return () => {
      cancelled = true
      controls?.stop()
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return { videoRef, status }
}
