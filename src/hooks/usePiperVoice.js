import { useEffect, useMemo, useState } from 'react'
import { piperEngine } from '../services/audio/piper/piperEngine.js'

/** Acompanha o download e o estado da voz neural Cadu. */
export function usePiperVoice() {
  const [state, setState] = useState(() => piperEngine.getState())

  useEffect(() => {
    piperEngine.refreshStatus().catch(() => {})
    return piperEngine.subscribe(setState)
  }, [])

  const actions = useMemo(
    () => ({
      download: () => piperEngine.download(),
      cancelDownload: () => piperEngine.cancelDownload(),
      remove: () => piperEngine.remove(),
      retry: () => piperEngine.retry(),
    }),
    [],
  )

  return { ...state, ...actions }
}
