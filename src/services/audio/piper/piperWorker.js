/**
 * Worker da voz Cadu (Piper). Roda fora da thread da interface para que a
 * animação do Mundinho continue fluida enquanto a frase é sintetizada.
 *
 * O modelo vem do Cache Storage (baixado na área dos pais). O motor WASM e os
 * dados de fonemas são servidos pelo próprio app e reaproveitados pelo service
 * worker. Se o modelo ainda não estiver no aparelho, avisamos o app para ele
 * continuar com a voz do sistema.
 */

import * as ort from 'onnxruntime-web/wasm'
import { createPiperPhonemize } from './piperPhonemize.js'
import caduConfig from './cadu.config.json'
import { PIPER_MODEL_CACHE, PIPER_MODEL_URL, piperLengthScale } from './constants.js'
import { normalizePcm, wavFromFloat32 } from './wav.js'

let baseUrl = ''
let config = null
let session = null
let phonemizer = null
let initPromise = null

let pendingPhoneme = null
let busy = false
let pendingRequest = null

function assetUrl(path) {
  return new URL(path, baseUrl).href
}

function errorCode(error) {
  const message = String(error?.message || error || 'PIPER_ERROR')
  return message === 'VOICE_NOT_DOWNLOADED' ? message : 'PIPER_INIT_ERROR'
}

async function loadCached(url) {
  const cache = await caches.open(PIPER_MODEL_CACHE)
  return cache.match(url)
}

async function ensureInit() {
  if (session && phonemizer) return
  if (initPromise) return initPromise

  initPromise = (async () => {
    const modelResponse = await loadCached(PIPER_MODEL_URL)
    if (!modelResponse) throw new Error('VOICE_NOT_DOWNLOADED')

    config = caduConfig

    // O app não usa COOP/COEP, então rodamos o WASM em uma única thread.
    // O nome `.js` (em vez de `.mjs`) evita bloqueio de MIME em hospedagens
    // estáticas mais conservadoras.
    ort.env.wasm.wasmPaths = {
      mjs: assetUrl('piper/ort-wasm-simd-threaded.js'),
      wasm: assetUrl('piper/ort-wasm-simd-threaded.wasm'),
    }
    ort.env.wasm.numThreads = 1
    ort.env.wasm.simd = true
    ort.env.logLevel = 'error'

    const modelBuffer = await modelResponse.arrayBuffer()
    session = await ort.InferenceSession.create(modelBuffer, {
      executionProviders: ['wasm'],
    })

    phonemizer = await createPiperPhonemize({
      print: (data) => {
        const pending = pendingPhoneme
        if (!pending) return
        try {
          const parsed = JSON.parse(data)
          pending.resolve(parsed.phoneme_ids ?? [])
        } catch (error) {
          pending.reject(error)
        }
      },
      printErr: (message) => {
        const pending = pendingPhoneme
        if (pending) pending.reject(new Error(String(message)))
      },
      locateFile: (url) => {
        if (url.endsWith('.wasm')) return assetUrl('piper/piper_phonemize.wasm')
        if (url.endsWith('.data')) return assetUrl('piper/piper_phonemize.data')
        return url
      },
    })
  })()

  try {
    await initPromise
  } finally {
    initPromise = null
  }
}

function phonemize(text) {
  if (!phonemizer || !config) return Promise.reject(new Error('PIPER_INIT_ERROR'))

  return new Promise((resolve, reject) => {
    let settled = false
    const finish = (callback, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      pendingPhoneme = null
      callback(value)
    }
    const timer = setTimeout(() => finish(reject, new Error('PHONEMIZE_TIMEOUT')), 20_000)

    pendingPhoneme = {
      resolve: (ids) => finish(resolve, ids),
      reject: (error) => finish(reject, error),
    }

    try {
      phonemizer.callMain([
        '-l',
        config.espeak.voice,
        '--input',
        JSON.stringify([{ text }]),
        '--espeak_data',
        '/espeak-ng-data',
      ])
    } catch (error) {
      finish(reject, error)
    }
  })
}

async function synthesize({ id, text, rate }) {
  try {
    await ensureInit()
    const phonemeIds = await phonemize(text)
    if (!Array.isArray(phonemeIds) || phonemeIds.length === 0) {
      throw new Error('PHONEMIZE_EMPTY')
    }

    const input = new ort.Tensor(
      'int64',
      BigInt64Array.from(phonemeIds.map((value) => BigInt(value))),
      [1, phonemeIds.length],
    )
    const inputLengths = new ort.Tensor(
      'int64',
      BigInt64Array.from([BigInt(phonemeIds.length)]),
      [1],
    )
    const scales = new ort.Tensor(
      'float32',
      Float32Array.from([
        config.inference.noise_scale,
        config.inference.length_scale * piperLengthScale(rate),
        config.inference.noise_w,
      ]),
      [3],
    )

    const feeds = { input, input_lengths: inputLengths, scales }
    if (config.num_speakers > 1 && config.default_speaker_id != null) {
      feeds.sid = new ort.Tensor(
        'int64',
        BigInt64Array.from([BigInt(config.default_speaker_id)]),
        [1],
      )
    }

    const results = await session.run(feeds)
    const pcm = results?.output?.data
    if (!pcm?.length) throw new Error('PIPER_EMPTY_AUDIO')

    const wav = wavFromFloat32(normalizePcm(pcm), config.audio.sample_rate)
    self.postMessage({ type: 'result', id, wav }, [wav])
  } catch (error) {
    self.postMessage({
      type: 'error',
      id,
      code: error?.message || 'PIPER_ERROR',
    })
  }
}

async function processQueue(request) {
  if (busy) {
    pendingRequest = request
    return
  }

  busy = true
  let current = request
  while (current) {
    await synthesize(current)
    current = pendingRequest
    pendingRequest = null
  }
  busy = false
}

self.onmessage = (event) => {
  const data = event.data || {}

  if (data.type === 'init') {
    baseUrl = data.baseUrl
    ensureInit()
      .then(() => self.postMessage({ type: 'ready' }))
      .catch((error) => {
        self.postMessage({
          type: 'init-error',
          code: errorCode(error),
          message: String(error?.message || error),
        })
      })
    return
  }

  if (data.type === 'speak') {
    processQueue(data)
    return
  }

  if (data.type === 'reset') {
    try {
      session?.release?.()
    } catch {
      /* ignora */
    }
    session = null
    phonemizer = null
    self.close()
  }
}
