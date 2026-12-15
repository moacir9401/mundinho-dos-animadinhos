/**
 * Substituto da ponte do Piper na build portátil.
 *
 * O HTML único é aberto por file://, onde o Worker e o runtime WASM não
 * conseguem carregar. A interface esconde o Cadu; este stub só mantém as
 * mesmas chamadas usadas pelo serviço de áudio e pelo hook de estado.
 */

const state = {
  supported: false,
  status: 'unsupported',
  error: '',
  phase: '',
  progress: 0,
  downloadedBytes: 0,
  totalBytes: 0,
}

const listeners = new Set()

export const piperEngine = {
  supported: false,

  getState() {
    return { ...state }
  },

  subscribe(listener) {
    listeners.add(listener)
    listener({ ...state })
    return () => listeners.delete(listener)
  },

  canSpeak() {
    return false
  },

  async refreshStatus() {
    return 'unsupported'
  },

  async preload() {
    return { ...state }
  },

  async download() {
    return { ...state }
  },

  cancelDownload() {},

  async remove() {
    return { ...state }
  },

  async retry() {
    return { ...state }
  },

  async speak() {
    const error = new Error('UNSUPPORTED')
    error.code = 'UNSUPPORTED'
    throw error
  },

  cancel() {},

  terminateWorker() {},
}
