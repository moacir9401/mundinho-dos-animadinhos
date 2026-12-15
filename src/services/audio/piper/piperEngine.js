/**
 * Ponte entre o app e o worker da voz Cadu.
 *
 * Responsabilidades:
 * - verificar se o modelo já está no Cache Storage;
 * - baixar o modelo com progresso e cancelamento;
 * - iniciar o worker sob demanda;
 * - enfileirar a última frase pedida (toques rápidos não acumulam falas);
 * - liberar tudo quando a família remove a voz.
 */

import {
  PIPER_MODEL_BYTES,
  PIPER_MODEL_CACHE,
  PIPER_MODEL_URL,
  PIPER_TOTAL_BYTES,
} from './constants.js'

const CANCELLED = 'CANCELLED'
const MISSING = 'VOICE_NOT_DOWNLOADED'

function cancelledError() {
  const error = new Error(CANCELLED)
  error.code = CANCELLED
  return error
}

function friendlyError(error) {
  const message = String(error?.message || error || '')
  if (/quota|storage/i.test(message)) {
    return 'Não há espaço suficiente no aparelho para guardar a voz. Libere espaço e tente de novo.'
  }
  if (/HTTP_\d+/i.test(message)) {
    return 'O download não terminou. Confira a internet e tente de novo.'
  }
  if (/failed to fetch|network|offline|load failed/i.test(message)) {
    return 'O download não terminou. Confira a internet e tente de novo.'
  }
  if (message === MISSING) return ''
  if (/memory|array buffer|allocation/i.test(message)) {
    return 'O aparelho não conseguiu carregar a voz agora. Tente fechar outras abas e de novo.'
  }
  return 'Não foi possível preparar a voz Cadu. Tente de novo com internet.'
}

class PiperEngine {
  constructor() {
    this.worker = null
    this.workerReady = null
    this.initResolve = null
    this.initReject = null
    this.listeners = new Set()
    this.status = 'unknown'
    this.error = ''
    this.phase = ''
    this.progress = 0
    this.downloadedBytes = 0
    this.totalBytes = PIPER_TOTAL_BYTES
    this.requestSeq = 0
    this.activeRequest = 0
    this.pendingRequest = null
    this.abortController = null
    this.cancelGeneration = 0
    this.supported = this.checkSupport()

    if (this.supported) {
      this.refreshStatus().catch(() => {})
    } else {
      this.status = 'unsupported'
    }
  }

  checkSupport() {
    if (typeof window === 'undefined') return false
    // O HTML único aberto por file:// não consegue carregar o worker nem o
    // runtime WASM; a voz do sistema assume nesse modo.
    const { protocol } = window.location
    if (protocol !== 'http:' && protocol !== 'https:') return false
    return (
      window.isSecureContext &&
      typeof Worker !== 'undefined' &&
      typeof WebAssembly !== 'undefined' &&
      typeof caches !== 'undefined'
    )
  }

  getState() {
    return {
      supported: this.supported,
      status: this.status,
      error: this.error,
      phase: this.phase,
      progress: this.progress,
      downloadedBytes: this.downloadedBytes,
      totalBytes: this.totalBytes,
    }
  }

  subscribe(listener) {
    this.listeners.add(listener)
    listener(this.getState())
    return () => this.listeners.delete(listener)
  }

  setState(patch) {
    Object.assign(this, patch)
    if (this.listeners.size === 0) return
    const state = this.getState()
    for (const listener of this.listeners) {
      try {
        listener(state)
      } catch {
        /* um ouvinte com problema não derruba os outros */
      }
    }
  }

  /** Usado pelo áudio para decidir entre Piper e a voz do sistema. */
  canSpeak() {
    return (
      this.supported &&
      ['unknown', 'downloaded', 'loading', 'ready'].includes(this.status)
    )
  }

  async refreshStatus() {
    if (!this.supported) return 'unsupported'
    if (['downloading', 'loading', 'ready', 'error'].includes(this.status)) return this.status

    const cache = await caches.open(PIPER_MODEL_CACHE)
    const model = await cache.match(PIPER_MODEL_URL)

    if (model) {
      if (this.status !== 'downloaded') {
        this.setState({
          status: 'downloaded',
          progress: 1,
          downloadedBytes: PIPER_TOTAL_BYTES,
          totalBytes: PIPER_TOTAL_BYTES,
          error: '',
          phase: '',
        })
      }
      return 'downloaded'
    }

    this.setState({
      status: 'missing',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: PIPER_TOTAL_BYTES,
      error: '',
      phase: '',
    })
    return 'missing'
  }

  updateProgress(downloaded) {
    const total = Math.max(this.totalBytes, PIPER_TOTAL_BYTES, downloaded, 1)
    this.setState({
      downloadedBytes: downloaded,
      progress: Math.min(1, downloaded / total),
      totalBytes: total,
    })
  }

  async fetchToCache(url, cacheName, expectedBytes, signal, onProgress) {
    const cache = await caches.open(cacheName)
    const cached = await cache.match(url)
    if (cached) {
      const size = Number(cached.headers.get('content-length')) || expectedBytes
      onProgress?.(size, size, true)
      return size
    }

    const response = await fetch(url, { signal, mode: 'cors' })
    if (!response.ok) throw new Error(`HTTP_${response.status}`)

    const contentLength = Number(response.headers.get('content-length')) || expectedBytes
    const chunks = []
    let received = 0

    if (response.body?.getReader) {
      const reader = response.body.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        received += value.byteLength
        onProgress?.(received, contentLength)
      }
    } else {
      const buffer = await response.arrayBuffer()
      chunks.push(new Uint8Array(buffer))
      received = buffer.byteLength
      onProgress?.(received, contentLength)
    }

    if (!received) throw new Error('EMPTY_FILE')
    const type = response.headers.get('content-type') || 'application/octet-stream'
    const blob = new Blob(chunks, { type })

    // Guardar o Blob inteiro (e não a resposta em streaming) evita que o
    // Cache Storage fique com uma entrada incompleta se a aba fechar.
    await cache.put(
      url,
      new Response(blob, {
        headers: {
          'Content-Type': type,
          'Content-Length': String(blob.size),
        },
      }),
    )
    onProgress?.(received, contentLength, true)
    return blob.size
  }

  async download() {
    if (!this.supported) throw new Error('UNSUPPORTED')
    if (this.status === 'downloading') return this.getState()

    const controller = new AbortController()
    this.abortController = controller
    this.setState({
      status: 'downloading',
      error: '',
      phase: 'Voz Cadu',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: PIPER_TOTAL_BYTES,
    })

    try {
      const size = await this.fetchToCache(
        PIPER_MODEL_URL,
        PIPER_MODEL_CACHE,
        PIPER_MODEL_BYTES,
        controller.signal,
        (received) => this.updateProgress(received),
      )

      this.setState({
        status: 'downloaded',
        phase: '',
        progress: 1,
        downloadedBytes: size,
        totalBytes: size,
        error: '',
      })
      // O modelo acabou de ser gravado: inicia o worker direto, sem depender
      // de outra checagem de cache.
      await this.ensureWorker()
      return this.getState()
    } catch (error) {
      if (error?.name === 'AbortError') {
        this.setState({ status: 'missing', phase: '', error: '', progress: 0, downloadedBytes: 0 })
        await this.refreshStatus().catch(() => {})
        return this.getState()
      }
      if (error?.code === MISSING || error?.message === MISSING) {
        this.setState({ status: 'missing', phase: '', error: '' })
        return this.getState()
      }
      this.setState({ status: 'error', phase: '', error: this.error || friendlyError(error) })
      throw error
    } finally {
      if (this.abortController === controller) this.abortController = null
    }
  }

  cancelDownload() {
    this.abortController?.abort()
  }

  async preload() {
    if (!this.supported) return
    if (this.status === 'unknown') {
      const status = await this.refreshStatus()
      if (status !== 'downloaded') return
    }
    if (!['downloaded', 'ready', 'loading'].includes(this.status)) return
    if (this.status === 'ready') return
    await this.ensureWorker()
  }

  terminateWorker(reason = cancelledError()) {
    this.cancelGeneration += 1
    if (this.initReject) {
      try {
        this.initReject(reason)
      } catch {
        /* ignora */
      }
    }
    this.initResolve = null
    this.initReject = null
    this.workerReady = null
    if (this.worker) {
      try {
        this.worker.terminate()
      } catch {
        /* ignora */
      }
      this.worker = null
    }
    this.cancelPending()
  }

  handleWorkerMessage(data) {
    if (!data || typeof data !== 'object') return

    if (data.type === 'ready') {
      this.setState({ status: 'ready', phase: '', error: '', progress: 1 })
      const resolve = this.initResolve
      this.initResolve = null
      this.initReject = null
      resolve?.(this.worker)
      return
    }

    if (data.type === 'init-error') {
      const missing = data.code === MISSING
      const error = new Error(data.code || data.message || 'PIPER_INIT_ERROR')
      error.code = data.code || 'PIPER_INIT_ERROR'
      this.setState({
        status: missing ? 'missing' : 'error',
        phase: '',
        error: missing ? '' : friendlyError(error.message),
      })
      this.terminateWorker(error)
      return
    }

    if (data.type === 'result') {
      if (data.id !== this.activeRequest) return
      const pending = this.pendingRequest
      this.pendingRequest = null
      this.activeRequest = 0
      if (!pending || pending.id !== data.id) return
      pending.resolve(new Blob([data.wav], { type: 'audio/wav' }))
      return
    }

    if (data.type === 'error') {
      if (data.id !== this.activeRequest) return
      const pending = this.pendingRequest
      this.pendingRequest = null
      this.activeRequest = 0
      if (!pending || pending.id !== data.id) return
      const error = new Error(data.code || 'PIPER_ERROR')
      error.code = data.code || 'PIPER_ERROR'
      pending.reject(error)
    }
  }

  handleWorkerFatal() {
    this.terminateWorker(new Error('PIPER_WORKER_STOPPED'))
    this.setState({
      status: 'error',
      phase: '',
      error: 'O motor de voz parou. Tente preparar a voz de novo.',
    })
  }

  ensureWorker() {
    if (!this.supported) return Promise.reject(new Error('UNSUPPORTED'))
    if (this.worker && this.workerReady) return this.workerReady

    let worker
    try {
      worker = new Worker(new URL('./piperWorker.js', import.meta.url), { type: 'module' })
    } catch (error) {
      this.setState({ status: 'error', phase: '', error: friendlyError(error) })
      return Promise.reject(error)
    }

    this.setState({ status: 'loading', phase: 'Preparando a voz', error: '' })
    this.worker = worker
    this.workerReady = new Promise((resolve, reject) => {
      this.initResolve = resolve
      this.initReject = reject
    })

    worker.onmessage = (event) => this.handleWorkerMessage(event.data)
    worker.onerror = () => this.handleWorkerFatal()
    worker.postMessage({
      type: 'init',
      baseUrl: new URL('.', document.baseURI).href,
    })
    return this.workerReady
  }

  cancelPending() {
    const pending = this.pendingRequest
    this.pendingRequest = null
    this.activeRequest = 0
    if (pending) {
      try {
        pending.reject(cancelledError())
      } catch {
        /* ignora */
      }
    }
  }

  cancel() {
    this.cancelGeneration += 1
    this.cancelPending()
  }

  async speak(text, rate = 1) {
    if (!this.supported) throw new Error('UNSUPPORTED')
    if (this.status === 'missing') throw new Error(MISSING)
    if (this.status === 'error' || this.status === 'unsupported') {
      throw new Error('PIPER_UNAVAILABLE')
    }

    const generation = this.cancelGeneration
    const worker = await this.ensureWorker()
    if (generation !== this.cancelGeneration) throw cancelledError()

    const id = ++this.requestSeq
    this.cancelPending()
    this.activeRequest = id

    return new Promise((resolve, reject) => {
      this.pendingRequest = { id, resolve, reject }
      worker.postMessage({ type: 'speak', id, text, rate })
    })
  }

  async remove() {
    this.cancelDownload()
    this.terminateWorker()
    await caches.delete(PIPER_MODEL_CACHE).catch(() => false)
    this.setState({
      status: 'missing',
      phase: '',
      error: '',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: PIPER_TOTAL_BYTES,
    })
  }

  async retry() {
    this.terminateWorker(new Error('PIPER_RETRY'))
    this.setState({
      status: 'unknown',
      phase: '',
      error: '',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: PIPER_TOTAL_BYTES,
    })
    const status = await this.refreshStatus()
    if (status === 'downloaded') await this.preload()
    return this.getState()
  }
}

export const piperEngine = new PiperEngine()
export default piperEngine
