import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'
import './styles/components.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// O app é instalado como PWA e continua funcionando offline depois da primeira visita.
const canUseServiceWorker =
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  (window.location.protocol === 'http:' || window.location.protocol === 'https:')

if (canUseServiceWorker) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      await navigator.serviceWorker.ready
      // Na primeira visita o service worker ainda não controlava a página, então
      // os arquivos já baixados são enviados para ele guardar no cache offline.
      const cacheLoadedAssets = () => {
        const urls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(window.location.origin))
        if (urls.length) registration.active?.postMessage({ type: 'CACHE_URLS', urls })
      }
      cacheLoadedAssets()
      // Fontes e imagens podem terminar de carregar depois do evento `load`.
      window.setTimeout(cacheLoadedAssets, 1800)
    } catch {
      /* sem service worker o app ainda funciona online */
    }
  })
}
