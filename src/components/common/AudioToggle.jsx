import { Volume2, VolumeX } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { audioService } from '../../services/audio/audioService.js'

export default function AudioToggle({ className = '' }) {
  const { settings, updateSettings } = useApp()
  const isOn = settings.sound || settings.voice

  const toggle = (event) => {
    event.stopPropagation()
    const next = !isOn
    audioService.setSettings({ sound: next, voice: next })
    updateSettings({ sound: next, voice: next })
    if (next) audioService.playSfx('pop')
  }

  return (
    <button
      type="button"
      className={`audio-toggle ${className}`.trim()}
      onClick={toggle}
      aria-label={isOn ? 'Desligar os sons' : 'Ligar os sons'}
      aria-pressed={isOn}
      title={isOn ? 'Desligar os sons' : 'Ligar os sons'}
    >
      {isOn ? <Volume2 size={25} strokeWidth={2.4} /> : <VolumeX size={25} strokeWidth={2.4} />}
    </button>
  )
}
