import { Volume2 } from 'lucide-react'

export function SpeakButton({ onClick, label = 'Ouvir', className = '' }) {
  return (
    <button type="button" className={`speak-button ${className}`.trim()} onClick={onClick} aria-label={label} title={label}>
      <Volume2 size={26} strokeWidth={2.5} aria-hidden="true" />
    </button>
  )
}
