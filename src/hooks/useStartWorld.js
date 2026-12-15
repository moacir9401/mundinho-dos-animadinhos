import { useEffect, useRef } from 'react'
import { useApp } from '../app/AppProvider.jsx'

/**
 * Marca a visita ao mundo uma única vez por montagem da página.
 * Evita contagem dupla no StrictMode do React em desenvolvimento.
 */
export function useStartWorld(worldId) {
  const { startWorld } = useApp()
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    startWorld(worldId)
  }, [startWorld, worldId])
}
