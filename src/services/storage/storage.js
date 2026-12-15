/**
 * Camada fina sobre o localStorage.
 * Toda leitura falha retorna o fallback; toda gravação falha retorna false.
 * Assim, modo privado, cota cheia ou navegador sem storage não quebram o app.
 */

function getBrowserStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const probeKey = '__mundinho_probe__'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return window.localStorage
  } catch {
    return null
  }
}

export function createStorage(backend) {
  const memory = new Map()
  let available = Boolean(backend)

  return {
    isAvailable() {
      return available
    },

    readJson(key, fallback) {
      try {
        const raw = available ? backend.getItem(key) : memory.get(key)
        if (!raw) return fallback
        return JSON.parse(raw)
      } catch {
        return fallback
      }
    },

    writeJson(key, value) {
      const serialized = JSON.stringify(value)
      try {
        if (available) backend.setItem(key, serialized)
        else memory.set(key, serialized)
        return true
      } catch (error) {
        // Em caso de cota cheia, guarda em memória para não perder a sessão atual.
        try {
          memory.set(key, serialized)
        } catch {
          /* ignora */
        }
        // QuotaExceededError é silencioso para a criança; o pai vê o aviso no painel.
        if (import.meta.env?.DEV) {
          console.warn('[storage] Não foi possível salvar.', error)
        }
        return false
      }
    },

    remove(key) {
      try {
        if (available) backend.removeItem(key)
        else memory.delete(key)
        return true
      } catch {
        memory.delete(key)
        return false
      }
    },
  }
}

export const browserStorage = getBrowserStorage()
export const appStorage = createStorage(browserStorage)
