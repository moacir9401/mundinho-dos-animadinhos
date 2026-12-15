import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { COLORS } from '../../data/colors.js'
import { characterForWorld, getWorld } from '../../data/worlds.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import { audioService } from '../../services/audio/audioService.js'
import ColorsQuiz from './ColorsQuiz.jsx'
import ColorSorting from './ColorSorting.jsx'
import './Colors.css'

const MENU_SPEECH = 'Mundo das cores! Quer achar as cores ou separar os objetos?'

function ColorsMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 480 })

  return (
    <div className="game-stage colors-menu">
      <PromptBubble
        guide="⭐"
        character={characterForWorld('cores')}
        text="Vamos brincar com as cores!"
        caption="Achar as cores ou separar os objetos?"
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="choice-grid">
        <button
          type="button"
          className="choice-card choice-card--rainbow"
          style={{ '--card-accent': '#ff5d8f', '--card-accent-dark': '#c92e63', '--card-light': '#ffe4ed' }}
          onClick={() => onChoose('find')}
        >
          <span className="choice-card__icon" aria-hidden="true">
            🌈
          </span>
          <span className="choice-card__text">
            <strong>Achar as cores</strong>
            <small>Ouça o nome e toque na cor</small>
          </span>
          <span className="choice-card__sparkle" aria-hidden="true">
            ✨
          </span>
        </button>

        <button
          type="button"
          className="choice-card choice-card--sort"
          style={{ '--card-accent': '#2ec4a6', '--card-accent-dark': '#13856f', '--card-light': '#defaf4' }}
          onClick={() => onChoose('sort')}
        >
          <span className="choice-card__icon" aria-hidden="true">
            🧺
          </span>
          <span className="choice-card__text">
            <strong>Separar as cores</strong>
            <small>Guarde os objetos na cesta certa</small>
          </span>
          <span className="choice-card__sparkle" aria-hidden="true">
            🌟
          </span>
        </button>
      </div>

      <div className="colors-palette" aria-hidden="true">
        {COLORS.map((color) => (
          <span
            key={color.id}
            className="colors-palette__dot"
            style={{ background: color.hex }}
            title={color.name}
          />
        ))}
      </div>
    </div>
  )
}

export default function Colors() {
  const navigate = useNavigate()
  const { settings } = useApp()
  const world = getWorld('cores')
  const [mode, setMode] = useState('menu')
  useStartWorld('cores')

  const chooseMode = (nextMode) => {
    audioService.playSfx('pop')
    if (settings.voice) {
      audioService.speak(nextMode === 'find' ? 'Vamos achar as cores!' : 'Vamos separar as cores!')
    }
    setMode(nextMode)
  }

  const backToMenu = () => setMode('menu')

  return (
    <div className="game-page colors-page" style={{ '--world-light': world.light }}>
      <TopBar title="Mundo das Cores" emoji="🎨" backTo="/mundos" />
      <div className="game-content">
        {mode === 'menu' ? <ColorsMenu onChoose={chooseMode} /> : null}
        {mode === 'find' ? <ColorsQuiz onExit={backToMenu} /> : null}
        {mode === 'sort' ? <ColorSorting onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
