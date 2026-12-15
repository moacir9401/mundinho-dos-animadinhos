import { useEffect, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight, Volume2, Star } from 'lucide-react'
import { ANIMALS, getAnimalSound } from '../../data/animals.js'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import './Animals.css'

const INSTRUCTION = 'Toque em um animal para ouvir o nome, o som e uma curiosidade!'

// Agrupar animais por categoria
const categories = [
  { id: 'fazenda', label: 'Fazenda', emoji: '🚜' },
  { id: 'zoologico', label: 'Zoológico', emoji: '🦁' },
  { id: 'aquatico', label: 'Aquático', emoji: '🐠' },
]

function playAnimal(animal) {
  audioService.stopSpeech()
  audioService.stopAudioFile()
  const soundUrl = getAnimalSound(animal.id)
  if (soundUrl) {
    audioService.playAudioFile(soundUrl, {
      onEnd: () => audioService.speak(`${animal.name}! ${animal.fact}`),
    })
    return
  }
  audioService.speak(`${animal.name}! ${animal.sound} ${animal.fact}`)
}

export default function Animals() {
  const {
    progress,
    recordAnimal,
    awardStars,
    finishWorld,
    isWorldCompleted,
  } = useApp()
  useStartWorld('animais')
  const [activeId, setActiveId] = useState(null)
  const [justCompleted, setJustCompleted] = useState(false)
  const closeRef = useRef(null)
  const active = ANIMALS.find((animal) => animal.id === activeId) ?? null

  useNarration(INSTRUCTION, { delay: 550, enabled: !active })

  const discovered = progress.animalsDiscovered
  const discoveredCount = ANIMALS.filter((animal) => discovered.includes(animal.id)).length

  // Counter for active animal index (safe findIndex)
  let activeIndex = -1
  if (active?.id && Array.isArray(ANIMALS)) {
    activeIndex = ANIMALS.findIndex((animal) => animal.id === active.id)
  }

  useEffect(() => {
    if (!active) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    window.setTimeout(() => closeRef.current?.focus(), 60)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(
    () => () => {
      audioService.stopSpeech()
      audioService.stopAudioFile()
    },
    [],
  )

  // Obter animais de uma categoria
  const getAnimalsByCategory = (categoryId) => {
    return ANIMALS.filter((animal) => animal.category === categoryId)
  }

  const categoryOrder = ['fazenda', 'zoologico', 'aquatico']

  const getVisibleCategories = () => {
    // Retorna apenas categorias que têm animais descobertos ou todos se nada descoberto
    if (discovered.length === 0) return categoryOrder
    const discoveredCategories = ANIMALS.filter((animal) => discovered.includes(animal.id)).reduce((acc, animal) => {
      acc.add(animal.category)
      return acc
    }, new Set())
    return categoryOrder.filter((cat) => discoveredCategories.has(cat) || discovered.length === 0)
  }

  const openAnimal = (animal) => {
    audioService.playSfx('tap')
    setActiveId(animal.id)
    const isNew = !discovered.includes(animal.id)
    recordAnimal(animal.id)
    if (isNew) {
      awardStars(1)
      if (discovered.length + 1 >= ANIMALS.length && !isWorldCompleted('animais')) {
        finishWorld('animais', 3)
        setJustCompleted(true)
      }
    }
    playAnimal(animal)
  }

  const close = () => {
    audioService.stopSpeech()
    audioService.stopAudioFile()
    setActiveId(null)
  }

  const navigateAnimal = (step) => {
    if (!active || !active.id) return
    if (!Array.isArray(ANIMALS)) return
    let index = ANIMALS.findIndex((animal) => animal.id === active.id)
    // Safety: ensure index is valid
    if (index < 0) index = 0
    const next = ANIMALS[(index + step + ANIMALS.length) % ANIMALS.length]
    setJustCompleted((current) => current)
    if (!discovered.includes(next.id)) {
      recordAnimal(next.id)
      awardStars(1)
      if (discovered.length + 1 >= ANIMALS.length && !isWorldCompleted('animais')) {
        finishWorld('animais', 3)
        setJustCompleted(true)
      }
    }
    audioService.playSfx('tap')
    setActiveId(next.id)
    playAnimal(next)
  }

  const repeat = () => {
    if (active) playAnimal(active)
    else audioService.speak(INSTRUCTION)
  }

  const categoryColors = {
    fazenda: '#7fb069',
    zoologico: '#e8a317',
    aquatico: '#00d2ff',
  }

  const categoryLabels = {
    fazenda: 'Fazenda 🚜',
    zoologico: 'Zoológico 🦁',
    aquatico: 'Aquático 🐠',
  }

  return (
    <div className="game-page animals-page" style={{ '--world-light': '#defaf4' }}>
      <TopBar title="Mundo dos Animais" emoji="🐾" backTo="/mundos" />
      <div className="game-content">
        <div className="game-stage game-stage--top">
          <PromptBubble
            guide="⭐"
            text="Quem faz au au, miau ou roarrr?"
            caption="Toque em um animal para descobrir!"
            onRepeat={repeat}
          />

          <div className="animals-progress">
            <span className="animals-progress__badge">
              <Star size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {discoveredCount} de {ANIMALS.length} conhecidos
            </span>
            <div className="animals-progress__bar" role="progressbar" aria-valuenow={discoveredCount} aria-valuemin={0} aria-valuemax={ANIMALS.length}>
              <span style={{ width: `${(discoveredCount / ANIMALS.length) * 100}%` }} />
            </div>
          </div>

          {justCompleted ? (
            <div className="animals-all-done anim-pop" role="status">
              🎉 Você conheceu todos os animaizinhos! Que aventura!
            </div>
          ) : null}

          <div className="animals-grid">
            {categoryOrder.map((categoryId) => {
              const categoryAnimals = getAnimalsByCategory(categoryId)
              if (categoryAnimals.length === 0) return null

              const hasDiscovered = discovered.length > 0
                ? discovered.some((id) => categoryAnimals.some((a) => a.id === id))
                : true // Show all if nothing discovered yet

              return (
                <div key={categoryId} className="animals-category">
                  <span className="animals-category__label" style={{ color: categoryColors[categoryId] }}>
                    {categoryLabels[categoryId]}
                  </span>
                  <div className="animals-category__grid">
                    {categoryAnimals.map((animal) => {
                      const known = discovered.includes(animal.id)
                      // Show only if discovered or if nothing discovered yet
                      if (!hasDiscovered && !known) return null
                      return (
                        <button
                          key={animal.id}
                          type="button"
                          className={`animal-card ${known ? 'is-known' : ''}`.trim()}
                          style={{ '--animal-color': animal.color, '--animal-light': animal.light }}
                          onClick={() => openAnimal(animal)}
                          aria-label={`Conhecer ${animal.name}`}
                        >
                          <span className="animal-card__emoji" aria-hidden="true">
                            {animal.emoji}
                          </span>
                          <span className="animal-card__name">{animal.name}</span>
                          <span className="animal-card__sound">{animal.sound}</span>
                          {known ? (
                            <span className="animal-card__known" aria-label="Já conhecido">
                              ★
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          <p className="animals-note">Ouça com calma. Cada bicho tem uma surpresa!</p>
        </div>
      </div>

      {active ? (
        <div className="animal-modal" role="dialog" aria-modal="true" aria-labelledby="animal-name">
          <div className="animal-modal__backdrop" onClick={close} aria-hidden="true" />
          <div
            className="animal-modal__card"
            style={{ '--animal-color': active.color, '--animal-light': active.light }}
          >
            <button type="button" className="animal-modal__close" onClick={close} ref={closeRef} aria-label="Fechar">
              <X size={26} strokeWidth={2.8} />
            </button>

            <div className="animal-modal__hero">
              <span className="animal-modal__blob" aria-hidden="true" />
              <span className="animal-modal__emoji" aria-hidden="true">
                {active.emoji}
              </span>
            </div>

            <h2 id="animal-name" className="animal-modal__name">
              {active.name}
            </h2>
            <div className="animal-modal__sound">{active.sound}</div>

            <div className="animal-modal__fact">
              <span className="animal-modal__fact-icon" aria-hidden="true">
                💡
              </span>
              <p>{active.fact}</p>
            </div>

            <button type="button" className="btn btn--green btn--big btn--block" onClick={repeat}>
              <Volume2 size={25} strokeWidth={2.6} aria-hidden="true" />
              Ouvir de novo
            </button>

            <div className="animal-modal__nav">
              <button type="button" className="animal-modal__arrow" onClick={() => navigateAnimal(-1)} aria-label="Animal anterior">
                <ChevronLeft size={26} strokeWidth={2.8} />
              </button>
              <span className="animal-modal__counter">
                {activeIndex >= 0 ? activeIndex + 1 : 0} de {ANIMALS.length}
              </span>
              <button type="button" className="animal-modal__arrow" onClick={() => navigateAnimal(1)} aria-label="Próximo animal">
                <ChevronRight size={26} strokeWidth={2.8} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
