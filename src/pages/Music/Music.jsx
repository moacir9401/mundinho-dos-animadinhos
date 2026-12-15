import { useCallback, useEffect, useRef, useState } from 'react'
import { Music2, Play, RotateCcw, Sparkles, Square, Star, Volume2 } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { characterForWorld } from '../../data/worlds.js'
import { INSTRUMENTS, PADS, SONGS } from '../../data/music.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import {
  RHYTHM_ROUNDS,
  buildRhythmPattern,
  noteColor,
  noteName,
  padById,
} from './musicGame.js'
import './Music.css'

const MENU_SPEECH =
  'Mundo da música! Quer tocar os botões, ouvir uma canção ou repetir um ritmo? Escolha uma brincadeira.'

const MODES = [
  {
    id: 'pads',
    emoji: '🎹',
    title: 'Tocar os sons',
    detail: 'Cada botão faz uma nota',
    color: '#ffb703',
    dark: '#b57d00',
    light: '#fff5d6',
  },
  {
    id: 'songs',
    emoji: '🎵',
    title: 'Ouvir canções',
    detail: 'Escolha uma melodia',
    color: '#ef476f',
    dark: '#b5204a',
    light: '#ffe4ec',
  },
  {
    id: 'rhythm',
    emoji: '🥁',
    title: 'Repetir o ritmo',
    detail: 'Escute e toque igual',
    color: '#2ec4a6',
    dark: '#13856f',
    light: '#defaf4',
  },
]

function InstrumentPicker({ instrument, onChange }) {
  return (
    <div className="music-instruments" role="group" aria-label="Escolher um instrumento">
      {INSTRUMENTS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`music-instrument ${instrument === item.id ? 'is-active' : ''}`.trim()}
          onClick={() => onChange(item.id)}
          aria-pressed={instrument === item.id}
          title={item.hint}
        >
          <span className="music-instrument__emoji" aria-hidden="true">
            {item.emoji}
          </span>
          <span>{item.name}</span>
        </button>
      ))}
    </div>
  )
}

function PadsBoard({ instrument, onPad, flashId, disabled = false }) {
  return (
    <div className="music-pads" role="group" aria-label="Botões das notas musicais">
      {PADS.map((pad) => (
        <button
          key={pad.id}
          type="button"
          className={`music-pad ${flashId === pad.id ? 'is-playing' : ''}`.trim()}
          style={{ '--pad-color': pad.color }}
          onClick={() => onPad(pad)}
          disabled={disabled}
          aria-label={`Tocar a nota ${pad.label}`}
        >
          <span className="music-pad__shine" aria-hidden="true" />
          <span className="music-pad__emoji" aria-hidden="true">
            {pad.emoji}
          </span>
          <span className="music-pad__label">{pad.label}</span>
        </button>
      ))}
    </div>
  )
}

function MusicMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 480 })
  const pintinho = characterForWorld('musica')

  return (
    <div className="game-stage music-menu">
      <PromptBubble
        character={pintinho}
        text="Vamos fazer música juntos!"
        caption="Toque, ouça ou repita um ritmo."
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="choice-grid music-choice-grid">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className="choice-card"
            style={{
              '--card-accent': mode.color,
              '--card-accent-dark': mode.dark,
              '--card-light': mode.light,
            }}
            onClick={() => onChoose(mode.id)}
          >
            <span className="choice-card__icon" aria-hidden="true">
              {mode.emoji}
            </span>
            <span className="choice-card__text">
              <strong>{mode.title}</strong>
              <small>{mode.detail}</small>
            </span>
            <span className="choice-card__sparkle" aria-hidden="true">
              ✨
            </span>
          </button>
        ))}
      </div>

      <div className="music-palette" aria-hidden="true">
        {PADS.map((pad) => (
          <span key={pad.id} className="music-palette__dot" style={{ background: pad.color }}>
            {pad.label}
          </span>
        ))}
      </div>
    </div>
  )
}

function FreePlay({ instrument, setInstrument }) {
  const { awardStars } = useApp()
  const [flashId, setFlashId] = useState(null)
  const [taps, setTaps] = useState(0)
  const rewardTimer = useRef(null)
  const flashTimer = useRef(null)
  const rewardedRef = useRef(false)

  useNarration('Toque nos botões coloridos para fazer música!', { delay: 500 })

  useEffect(
    () => () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
      if (rewardTimer.current) window.clearTimeout(rewardTimer.current)
    },
    [],
  )

  const flashPad = (padId) => {
    setFlashId(padId)
    if (flashTimer.current) window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setFlashId(null), 280)
  }

  const playPad = (pad) => {
    flashPad(pad.id)
    audioService.playInstrument(instrument, pad.note)
    setTaps((current) => current + 1)
    if (!rewardedRef.current && taps + 1 >= 6) {
      rewardedRef.current = true
      awardStars(1)
      audioService.playSfx('star')
      audioService.speak('Muito bem! Você está fazendo música!')
      if (rewardTimer.current) window.clearTimeout(rewardTimer.current)
      rewardTimer.current = window.setTimeout(() => audioService.speak('Continue tocando ou escolha uma canção.'), 3500)
    }
  }

  const chooseInstrument = (instrumentId) => {
    setInstrument(instrumentId)
    audioService.playInstrument(instrumentId, 'C5')
    const found = INSTRUMENTS.find((item) => item.id === instrumentId)
    audioService.speak(`Agora é ${found?.name ?? 'outro instrumento'}!`)
  }

  return (
    <div className="game-stage game-stage--top music-mode">
      <div className="music-toolbar">
        <span className="music-toolbar__title">
          <Music2 size={20} strokeWidth={2.6} aria-hidden="true" />
          Tocar os sons
        </span>
        <span className="music-toolbar__hint">Cada botão é uma nota</span>
      </div>

      <PromptBubble
        character={characterForWorld('musica')}
        text="Toque nos botões coloridos!"
        caption="Dó, ré, mi, sol, lá… cada um tem um som."
        onRepeat={() => audioService.speak('Toque nos botões coloridos! Cada um faz uma nota diferente.')}
      />

      <InstrumentPicker instrument={instrument} onChange={chooseInstrument} />

      <PadsBoard instrument={instrument} onPad={playPad} flashId={flashId} />

      <div className="music-freefooter">
        <span className="music-freefooter__stars" aria-live="polite">
          <Star size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          {rewardedRef.current ? 'Que música linda!' : `${Math.min(taps, 6)} de 6 toques`}
        </span>
        <Volume2 size={18} strokeWidth={2.4} aria-hidden="true" />
        <span>Toque com calma e escute cada som.</span>
      </div>
    </div>
  )
}

function Songs({ instrument, setInstrument }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [songIndex, setSongIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [songDone, setSongDone] = useState(false)
  const scoreRef = useRef(null)
  const finishedRef = useRef(false)
  const song = SONGS[songIndex]

  useEffect(
    () => () => {
      audioService.stopMelody()
    },
    [],
  )

  useEffect(() => {
    if (activeIndex < 0 || !scoreRef.current) return
    const node = scoreRef.current.children[activeIndex]
    if (!node) return
    const parent = scoreRef.current
    const target = node.offsetLeft - parent.clientWidth / 2 + node.clientWidth / 2
    parent.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [activeIndex])

  const stopPlayback = useCallback(() => {
    audioService.stopMelody()
    audioService.stopSpeech()
    setPlaying(false)
    setActiveIndex(-1)
  }, [])

  const playSong = (targetSong = song) => {
    stopPlayback()
    setSongDone(false)
    setPlaying(true)
    audioService.playMelody(targetSong.notes, {
      tempo: targetSong.tempo,
      instrument,
      onNote: (index) => setActiveIndex(index),
      onEnd: () => {
        setPlaying(false)
        setActiveIndex(-1)
        setSongDone(true)
        audioService.playSfx('success')
        audioService.speak(`Muito bem! Você ouviu ${targetSong.title}!`)
        if (!finishedRef.current) {
          finishedRef.current = true
          finishWorld('musica', 2)
        } else {
          awardStars(1)
        }
      },
    })
  }

  const chooseSong = (index) => {
    if (playing) stopPlayback()
    setSongIndex(index)
    setSongDone(false)
    setActiveIndex(-1)
    audioService.playSfx('tap')
    audioService.speak(SONGS[index].title)
  }

  const chooseInstrument = (instrumentId) => {
    setInstrument(instrumentId)
    audioService.playInstrument(instrumentId, 'C5')
    const found = INSTRUMENTS.find((item) => item.id === instrumentId)
    audioService.speak(found?.name ?? 'Instrumento')
  }

  return (
    <div className="game-stage game-stage--top music-mode">
      <div className="music-toolbar">
        <span className="music-toolbar__title">
          <Play size={20} strokeWidth={2.6} aria-hidden="true" />
          Ouvir canções
        </span>
        <span className="music-toolbar__hint">{SONGS.length} melodias</span>
      </div>

      <PromptBubble
        character={characterForWorld('musica')}
        text={playing ? `Tocando: ${song.title}` : 'Qual canção você quer ouvir?'}
        caption={playing ? 'Acompanhe as notinhas que estão brilhando.' : 'Escolha uma canção e aperte tocar.'}
        onRepeat={() => audioService.speak('Escolha uma canção e aperte o botão de tocar.')}
      />

      <div className="music-song-list" role="group" aria-label="Escolher uma canção">
        {SONGS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`music-song ${index === songIndex ? 'is-active' : ''}`.trim()}
            onClick={() => chooseSong(index)}
            aria-pressed={index === songIndex}
          >
            <span className="music-song__emoji" aria-hidden="true">
              {item.emoji}
            </span>
            <span className="music-song__text">
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
            </span>
          </button>
        ))}
      </div>

      <InstrumentPicker instrument={instrument} onChange={chooseInstrument} />

      <div className="music-player" aria-live="polite">
        <div className="music-player__now">
          <span className="music-player__emoji" aria-hidden="true">
            {playing && activeIndex >= 0 && song.notes[activeIndex] ? '🎶' : song.emoji}
          </span>
          <div className="music-player__text">
            <strong>{playing ? 'Tocando agora' : songDone ? 'Canção completa!' : song.title}</strong>
            <small>
              {playing
                ? `${Math.min(activeIndex + 1, song.notes.length)} de ${song.notes.length} notinhas`
                : song.subtitle}
            </small>
          </div>
          <button
            type="button"
            className={`btn ${playing ? 'btn--soft' : 'btn--yellow'} music-player__button`}
            onClick={() => (playing ? stopPlayback() : playSong())}
          >
            {playing ? (
              <>
                <Square size={20} strokeWidth={2.8} aria-hidden="true" />
                Parar
              </>
            ) : (
              <>
                <Play size={22} strokeWidth={2.8} aria-hidden="true" />
                Tocar
              </>
            )}
          </button>
        </div>

        <div
          className="music-score"
          ref={scoreRef}
          role="list"
          aria-label="Notas da canção"
          tabIndex={-1}
        >
          {song.notes.map((note, index) => (
            <span
              key={`${song.id}-${index}`}
              role="listitem"
              className={`music-note ${index === activeIndex ? 'is-active' : ''} ${note ? '' : 'is-rest'}`.trim()}
              style={{ '--note-color': noteColor(note) }}
            >
              {note ? noteName(note) : '·'}
            </span>
          ))}
        </div>

        {songDone ? (
          <div className="music-song-done anim-pop" role="status">
            <Star size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            Que lindo! Você ouviu a canção até o fim.
          </div>
        ) : (
          <p className="music-player__tip">
            {playing ? 'Escute com carinho e acompanhe as notas.' : 'Dica: tente ouvir uma canção diferente.'}
          </p>
        )}
      </div>
    </div>
  )
}

function Rhythm({ instrument, onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [roundIndex, setRoundIndex] = useState(0)
  const [pattern, setPattern] = useState(() => buildRhythmPattern(0))
  const [phase, setPhase] = useState('listen')
  const [played, setPlayed] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [flashId, setFlashId] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const flashTimer = useRef(null)

  useEffect(
    () => () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
      audioService.stopMelody()
    },
    [],
  )

  const flashPad = useCallback((padId) => {
    setFlashId(padId)
    if (flashTimer.current) window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setFlashId(null), 260)
  }, [])

  const startListening = useCallback(
    (targetPattern) => {
      audioService.stopSpeech()
      audioService.stopMelody()
      setPhase('listen')
      setPlayed([])
      setActiveIndex(-1)
      setFeedback(null)
      const notes = targetPattern.map((padId) => padById(padId).note)
      audioService.playMelody(notes, {
        tempo: 450,
        instrument,
        onNote: (index) => {
          setActiveIndex(index)
          flashPad(targetPattern[index])
        },
        onEnd: () => {
          setActiveIndex(-1)
          setPhase('repeat')
          audioService.speak('Agora você! Repita o ritmo.')
        },
      })
    },
    [flashPad, instrument],
  )

  useEffect(() => {
    if (done) return undefined
    const timer = window.setTimeout(() => startListening(pattern), 1400)
    return () => {
      window.clearTimeout(timer)
      audioService.stopMelody()
    }
  }, [done, pattern, startListening])

  const tapPad = (pad) => {
    if (phase !== 'repeat' || done) return
    audioService.playInstrument(instrument, pad.note)
    flashPad(pad.id)

    const expected = pattern[played.length]
    if (pad.id !== expected) {
      audioService.playSfx('wrong')
      setFeedback('Quase! Escute o ritmo de novo.')
      setPhase('listen')
      setPlayed([])
      audioService.speak('Quase! Escute o ritmo de novo.')
      later(() => startListening(pattern), 1000)
      return
    }

    const nextPlayed = [...played, pad.id]
    setPlayed(nextPlayed)
    setFeedback(null)

    if (nextPlayed.length < pattern.length) return

    setPhase('success')
    setFeedback('Isso! Você repetiu o ritmo!')
    audioService.playSfx('success')
    audioService.speak('Muito bem! Você repetiu o ritmo!')
    awardStars(1)

    later(() => {
      if (roundIndex >= RHYTHM_ROUNDS.length - 1) {
        finishWorld('musica', 3)
        setDone(true)
        return
      }
      const nextIndex = roundIndex + 1
      setRoundIndex(nextIndex)
      setPattern(buildRhythmPattern(nextIndex))
      setPlayed([])
      setFeedback(null)
    }, 1700)
  }

  const replay = () => {
    setDone(false)
    setRoundIndex(0)
    setPattern(buildRhythmPattern(0))
    setPlayed([])
    setFeedback(null)
  }

  const caption =
    phase === 'listen'
      ? 'Escute com atenção…'
      : phase === 'repeat'
        ? 'Agora toque nos mesmos botões!'
        : 'Muito bem! Prepare-se para o próximo.'

  return (
    <>
      <div className="game-stage game-stage--top music-mode">
        <div className="round-topline">
          <ProgressDots total={RHYTHM_ROUNDS.length} current={roundIndex} label="Rodadas de ritmo" />
          <span className="round-count">
            {roundIndex + 1} de {RHYTHM_ROUNDS.length}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('musica')}
          text={phase === 'listen' ? 'Escute o ritmo do Pintinho!' : 'Repita o ritmo!'}
          caption={caption}
          onRepeat={() => startListening(pattern)}
        />

        <div className="rhythm-panel" aria-live="polite">
          <div className="rhythm-pattern" aria-label={`Padrão com ${pattern.length} toques`}>
            {pattern.map((padId, index) => {
              const pad = padById(padId)
              const isDone = index < played.length
              const isActive = phase === 'listen' && index === activeIndex
              return (
                <span
                  key={`${padId}-${index}`}
                  className={`rhythm-dot ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`.trim()}
                  style={{ '--dot-color': pad.color }}
                  aria-hidden="true"
                >
                  {pad.emoji}
                </span>
              )
            })}
          </div>
          <div className="rhythm-actions">
            <button
              type="button"
              className="btn btn--soft btn--small"
              onClick={() => startListening(pattern)}
              disabled={phase === 'listen'}
            >
              <RotateCcw size={18} strokeWidth={2.6} aria-hidden="true" />
              Ouvir de novo
            </button>
            <span className={`rhythm-status ${feedback ? 'is-good' : ''}`}>
              {phase === 'listen' ? 'Ouvindo…' : phase === 'repeat' ? 'Sua vez!' : feedback ?? 'Muito bem!'}
            </span>
          </div>
        </div>

        <PadsBoard
          instrument={instrument}
          onPad={tapPad}
          flashId={flashId}
          disabled={phase === 'listen' || phase === 'success' || done}
        />
      </div>

      <Celebration
        open={done}
        emoji="🥁"
        title="Ritmo perfeito!"
        message="Você escutou e repetiu todos os ritmos. O Pintinho ficou muito feliz!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Outras brincadeiras"
        seed={31}
      />
    </>
  )
}

export default function Music() {
  const { settings } = useApp()
  useStartWorld('musica')
  const [mode, setMode] = useState('menu')
  const [instrument, setInstrument] = useState('xilofone')

  const chooseMode = (nextMode) => {
    audioService.stopMelody()
    audioService.playSfx('pop')
    if (settings.voice) {
      const speech =
        nextMode === 'pads'
          ? 'Vamos tocar os sons!'
          : nextMode === 'songs'
            ? 'Vamos ouvir uma canção!'
            : 'Vamos repetir o ritmo!'
      audioService.speak(speech)
    }
    setMode(nextMode)
  }

  return (
    <div className="game-page music-page" style={{ '--world-light': '#fff5d6' }}>
      <TopBar title="Mundo da Música" emoji="🎵" backTo="/mundos" />
      <div className="game-content music-content">
        {mode === 'menu' ? <MusicMenu onChoose={chooseMode} /> : null}

        {mode !== 'menu' ? (
          <>
            <div className="music-tabs" role="tablist" aria-label="Brincadeiras musicais">
              {MODES.map((item) => {
                const Icon = item.id === 'pads' ? Music2 : item.id === 'songs' ? Play : Sparkles
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={mode === item.id}
                    className={`music-tab ${mode === item.id ? 'is-active' : ''}`.trim()}
                    onClick={() => chooseMode(item.id)}
                  >
                    <Icon size={18} strokeWidth={2.6} aria-hidden="true" />
                    {item.title}
                  </button>
                )
              })}
              <button type="button" className="music-tab music-tab--menu" onClick={() => setMode('menu')}>
                <RotateCcw size={17} strokeWidth={2.6} aria-hidden="true" />
                Trocar
              </button>
            </div>

            {mode === 'pads' ? <FreePlay instrument={instrument} setInstrument={setInstrument} /> : null}
            {mode === 'songs' ? <Songs instrument={instrument} setInstrument={setInstrument} /> : null}
            {mode === 'rhythm' ? <Rhythm instrument={instrument} onExit={() => setMode('menu')} /> : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
