import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Play, Sparkles, Star } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import {
  ACADEMY_CATEGORIES,
  ACADEMY_GAMES,
  ACADEMY_LEVELS,
  gamesForCategory,
  getAcademyCategory,
  getAcademyGame,
  getAcademyLevel,
} from '../../data/academy.js'
import { CHARACTERS_BY_ID, getGroupImage } from '../../data/characters.js'
import {
  academyGameProgress,
  academyLevelsCompleted,
  academyStats,
  recommendedAcademyLevel,
} from '../../services/progress/academyProgress.js'
import { useNarration } from '../../hooks/useNarration.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import AcademyDemo from './components/AcademyDemo.jsx'
import OficinaGame from './games/OficinaGame.jsx'
import EncontreGame from './games/EncontreGame.jsx'
import CaminhoGame from './games/CaminhoGame.jsx'
import ConversandoGame from './games/ConversandoGame.jsx'
import JuntosGame from './games/JuntosGame.jsx'
import HistoriaGame from './games/HistoriaGame.jsx'
import LetrasNumerosGame from './games/LetrasNumerosGame.jsx'
import CuidarGame from './games/CuidarGame.jsx'
import MemoriaGame from './games/MemoriaGame.jsx'
import ConquistasGame from './games/ConquistasGame.jsx'
import './Academy.css'

const GAME_COMPONENTS = {
  oficina: OficinaGame,
  encontre: EncontreGame,
  caminho: CaminhoGame,
  conversando: ConversandoGame,
  juntos: JuntosGame,
  historia: HistoriaGame,
  'letras-numeros': LetrasNumerosGame,
  cuidar: CuidarGame,
  memoria: MemoriaGame,
  conquistas: ConquistasGame,
}

function categoryProgress(progress, categoryId) {
  const games = gamesForCategory(categoryId)
  const done = games.filter(
    (game) => academyGameProgress(progress, game.id).completions > 0,
  ).length
  return { total: games.length, done }
}

export default function Academy() {
  const navigate = useNavigate()
  const { progress, startAcademy } = useApp()
  const [view, setView] = useState('home')
  const [categoryId, setCategoryId] = useState(null)
  const [gameId, setGameId] = useState(null)
  const [level, setLevel] = useState(null)
  const [showDemo, setShowDemo] = useState(false)

  const category = getAcademyCategory(categoryId)
  const game = getAcademyGame(gameId)
  const GameComponent = game ? GAME_COMPONENTS[game.id] : null
  const groupImage = getGroupImage()
  const stats = academyStats(progress)

  const lastGame = getAcademyGame(progress.academy?.lastGameId)
  const suggestion =
    lastGame ??
    ACADEMY_GAMES.find(
      (item) => academyGameProgress(progress, item.id).completions === 0,
    ) ??
    ACADEMY_GAMES[0]
  const lastLevel = progress.academy?.lastLevel ?? 1
  const lastCompleted =
    lastGame &&
    academyLevelsCompleted(progress, suggestion.id).includes(lastLevel)
  const continueLevel =
    lastGame && !lastCompleted
      ? lastLevel
      : recommendedAcademyLevel(progress, suggestion.id)

  const navigationSpeech =
    view === 'home'
      ? 'Academia dos Animadinhos! Escolha uma turma de brincadeiras e venha aprender com os seus amigos.'
      : view === 'category' && category
        ? `${category.title}! ${category.description}`
        : view === 'levels' && game
          ? `${game.title}! ${game.description} Escolha um nível para brincar.`
          : ''

  useNarration(navigationSpeech, { delay: 560, enabled: Boolean(navigationSpeech) })

  const goBack = () => {
    audioService.playSfx('pop')
    if (view === 'play') {
      setView('levels')
      setShowDemo(false)
      setLevel(null)
      return
    }
    if (view === 'levels') {
      setView('category')
      setGameId(null)
      return
    }
    if (view === 'category') {
      setView('home')
      setCategoryId(null)
      return
    }
    navigate('/')
  }

  const openCategory = (nextCategory) => {
    audioService.playSfx('pop')
    setCategoryId(nextCategory.id)
    setView('category')
  }

  const openGame = (nextGame) => {
    audioService.playSfx('pop')
    setGameId(nextGame.id)
    setLevel(null)
    setShowDemo(false)
    setView('levels')
  }

  const chooseLevel = (nextLevel) => {
    if (!game) return
    audioService.playSfx('pop')
    startAcademy(game.id, nextLevel)
    setLevel(nextLevel)
    setShowDemo(true)
    setView('play')
  }

  const continuePlaying = () => {
    if (!suggestion) return
    audioService.playSfx('pop')
    startAcademy(suggestion.id, continueLevel)
    setGameId(suggestion.id)
    setLevel(continueLevel)
    setShowDemo(true)
    setView('play')
  }

  const leavePlay = () => {
    audioService.playSfx('pop')
    setShowDemo(false)
    setLevel(null)
    setView('levels')
  }

  const barTitle =
    view === 'home'
      ? 'Academia dos Animadinhos'
      : view === 'category'
        ? category?.title ?? 'Academia'
        : game
          ? `${game.shortTitle}${level ? ` · ${getAcademyLevel(level).label}` : ''}`
          : 'Academia'
  const barEmoji = view === 'home' ? '🎓' : view === 'category' ? category?.emoji : game?.emoji

  return (
    <div className="game-page academy-page">
      <TopBar
        title={barTitle}
        emoji={barEmoji}
        backTo="/"
        backLabel={view === 'home' ? 'Voltar para o início' : 'Voltar'}
        onBack={goBack}
      />

      <div className="game-content academy-content-wrap">
        {view === 'home' ? (
          <main className="academy-content">
            <section className="academy-hero">
              <div className="academy-hero__art">
                {groupImage ? (
                  <img src={groupImage} alt="" loading="lazy" decoding="async" />
                ) : (
                  <div className="academy-hero__friends" aria-hidden="true">
                    <CharacterAvatar character={CHARACTERS_BY_ID.dino} size="md" decorative />
                    <CharacterAvatar character={CHARACTERS_BY_ID.coelhinha} size="md" decorative />
                    <CharacterAvatar character={CHARACTERS_BY_ID.corujinha} size="md" decorative />
                    <CharacterAvatar character={CHARACTERS_BY_ID.cachorrinho} size="md" decorative />
                  </div>
                )}
                <span className="academy-hero__badge" aria-hidden="true">
                  🎓
                </span>
              </div>

              <div className="academy-hero__text">
                <span className="academy-eyebrow">10 jogos para aprender brincando</span>
                <h1>Academia dos Animadinhos</h1>
                <p>
                  Escolha uma turma de brincadeiras e venha aprender com os seus amigos. Cada jogo
                  tem três níveis e muitos amigos para brincar!
                </p>

                <div className="academy-hero__stats" aria-label="Progresso da Academia">
                  <span className="academy-chip">
                    <Sparkles size={17} strokeWidth={2.6} aria-hidden="true" />
                    <strong>{stats.gamesPlayed}</strong> de 10 explorados
                  </span>
                  <span className="academy-chip">
                    <Star size={17} strokeWidth={2.4} aria-hidden="true" />
                    <strong>{stats.levelsCompleted}</strong> níveis concluídos
                  </span>
                  <span className="academy-chip">
                    <Check size={17} strokeWidth={2.8} aria-hidden="true" />
                    <strong>{stats.gamesCompleted}</strong> figurinhas
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn--primary btn--big academy-continue"
                  onClick={continuePlaying}
                >
                  <span className="academy-continue__icon" aria-hidden="true">
                    <Play size={24} strokeWidth={2.8} fill="currentColor" />
                  </span>
                  <span className="academy-continue__text">
                    <strong>Continuar brincando</strong>
                    <small>
                      {suggestion.shortTitle} · {getAcademyLevel(continueLevel).label}
                    </small>
                  </span>
                  <ArrowRight size={24} strokeWidth={2.8} aria-hidden="true" />
                </button>
              </div>
            </section>

            <div className="academy-categories-head">
              <h2>Escolha uma turma de brincadeiras</h2>
              <span>Toque em uma para ver os jogos</span>
            </div>

            <div className="academy-categories">
              {ACADEMY_CATEGORIES.map((item) => {
                const { total, done } = categoryProgress(progress, item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="academy-category-card"
                    style={{
                      '--category-color': item.color,
                      '--category-dark': item.colorDark,
                      '--category-light': item.light,
                    }}
                    onClick={() => openCategory(item)}
                  >
                    <span className="academy-category-card__emoji" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="academy-category-card__body">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                      <span className="academy-category-card__progress">
                        <span className="academy-progress-bar" aria-hidden="true">
                          <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                        </span>
                        <span>
                          {done} de {total}
                        </span>
                      </span>
                    </span>
                    <span className="academy-category-card__go" aria-hidden="true">
                      <ArrowRight size={22} strokeWidth={2.8} />
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="academy-note">
              <Sparkles size={17} strokeWidth={2.5} aria-hidden="true" />
              Sem pressa e sem pontuação: aqui o importante é brincar e tentar quantas vezes quiser.
            </p>
          </main>
        ) : null}

        {view === 'category' && category ? (
          <main className="academy-content">
            <section
              className="academy-category-hero"
              style={{
                '--category-color': category.color,
                '--category-dark': category.colorDark,
                '--category-light': category.light,
              }}
            >
              <span className="academy-category-hero__emoji" aria-hidden="true">
                {category.emoji}
              </span>
              <div className="academy-category-hero__text">
                <span className="academy-eyebrow">Turma de brincadeiras</span>
                <h1>{category.title}</h1>
                <p>{category.description}</p>
              </div>
            </section>

            <div className="academy-games">
              {gamesForCategory(category.id).map((item) => {
                const gameProgress = academyGameProgress(progress, item.id)
                const completedLevels = academyLevelsCompleted(progress, item.id)
                const character = CHARACTERS_BY_ID[item.characterId]
                const done = gameProgress.completions > 0
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`academy-game-card ${done ? 'is-done' : ''}`.trim()}
                    style={{
                      '--game-color': item.color,
                      '--game-dark': item.colorDark,
                      '--game-light': item.light,
                    }}
                    onClick={() => openGame(item)}
                  >
                    <span className="academy-game-card__art">
                      <CharacterAvatar character={character} size="lg" decorative />
                      {done ? (
                        <span className="academy-game-card__sticker" aria-hidden="true">
                          {item.sticker}
                        </span>
                      ) : null}
                    </span>
                    <span className="academy-game-card__body">
                      <span className="academy-game-card__title">
                        <span aria-hidden="true">{item.emoji}</span>
                        {item.title}
                      </span>
                      <small>{item.description}</small>
                      <span className="academy-level-dots">
                        {ACADEMY_LEVELS.map((academyLevel) => {
                          const levelDone = completedLevels.includes(academyLevel.id)
                          return (
                            <span
                              key={academyLevel.id}
                              className={`academy-level-dot ${levelDone ? 'is-done' : ''}`.trim()}
                              aria-hidden="true"
                            >
                              {levelDone ? '★' : '☆'}
                            </span>
                          )
                        })}
                        <em>
                          {completedLevels.length
                            ? `${completedLevels.length} de 3 níveis`
                            : 'Novo para você!'}
                        </em>
                      </span>
                    </span>
                    <span className="academy-game-card__go" aria-hidden="true">
                      <ArrowRight size={24} strokeWidth={2.8} />
                    </span>
                  </button>
                )
              })}
            </div>
          </main>
        ) : null}

        {view === 'levels' && game ? (
          <main className="academy-content">
            <section
              className="academy-game-hero"
              style={{
                '--game-color': game.color,
                '--game-dark': game.colorDark,
                '--game-light': game.light,
              }}
            >
              <span className="academy-game-hero__art">
                <CharacterAvatar
                  character={CHARACTERS_BY_ID[game.characterId]}
                  size="lg"
                  decorative
                />
              </span>
              <div className="academy-game-hero__text">
                <span className="academy-eyebrow">{category?.title ?? 'Academia'}</span>
                <h1>{game.title}</h1>
                <p>{game.description}</p>
              </div>
            </section>

            <div className="academy-categories-head">
              <h2>Escolha um nível</h2>
              <span>Você pode voltar a qualquer nível depois</span>
            </div>

            <div className="academy-levels">
              {ACADEMY_LEVELS.map((academyLevel) => {
                const levelProgress = academyGameProgress(progress, game.id).levels[academyLevel.id]
                const done = levelProgress.completions > 0
                const recommended = recommendedAcademyLevel(progress, game.id) === academyLevel.id
                return (
                  <button
                    key={academyLevel.id}
                    type="button"
                    className={`academy-level-card ${done ? 'is-done' : ''} ${
                      recommended && !done ? 'is-suggested' : ''
                    }`.trim()}
                    style={{
                      '--game-color': game.color,
                      '--game-dark': game.colorDark,
                      '--game-light': game.light,
                    }}
                    onClick={() => chooseLevel(academyLevel.id)}
                  >
                    <span className="academy-level-card__top">
                      <span className="academy-level-card__emoji" aria-hidden="true">
                        {academyLevel.emoji}
                      </span>
                      {done ? (
                        <span className="academy-level-card__check" aria-label="Nível já concluído">
                          <Check size={17} strokeWidth={3} />
                        </span>
                      ) : null}
                    </span>
                    <strong className="academy-level-card__title">{academyLevel.label}</strong>
                    <small className="academy-level-card__desc">{academyLevel.description}</small>
                    <span className="academy-level-card__foot">
                      {done
                        ? 'Você já conseguiu! Pode brincar de novo'
                        : recommended
                          ? 'Vamos tentar este?'
                          : 'Pode brincar também'}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="academy-note">
              <Sparkles size={17} strokeWidth={2.5} aria-hidden="true" />
              Cada nível tem uma demonstração antes de começar. Tente quantas vezes quiser!
            </p>
          </main>
        ) : null}

        {view === 'play' && game && GameComponent ? (
          showDemo ? (
            <AcademyDemo game={game} onDone={() => setShowDemo(false)} />
          ) : (
            <GameComponent
              key={`${game.id}-${level}`}
              game={game}
              level={level}
              onExit={leavePlay}
              onReplayStart={() => startAcademy(game.id, level)}
            />
          )
        ) : null}
      </div>
    </div>
  )
}
