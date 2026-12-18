import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Check,
  ChevronDown,
  Clock3,
  Database,
  Gauge,
  GraduationCap,
  Heart,
  Images,
  Info,
  Layers,
  LogOut,
  Mic,
  Music,
  PawPrint,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { ANIMALS } from '../../data/animals.js'
import { audioService } from '../../services/audio/audioService.js'
import { formatVoiceLabel, isGoogleFemaleVoice } from '../../services/audio/voice.js'
import {
  PIPER_VOICE_ID,
  PIPER_VOICE_LABEL,
  formatBytes,
  isPiperVoice,
} from '../../services/audio/piper/constants.js'
import { SESSION_LIMITS, VOICE_RATES } from '../../services/progress/progressService.js'
import { academyStats } from '../../services/progress/academyProgress.js'
import { usePiperVoice } from '../../hooks/usePiperVoice.js'
import { useVoices } from '../../hooks/useVoices.js'
import { PORTABLE } from '../../app/buildMode.js'
import TopBar from '../../components/layout/TopBar.jsx'
import HoldToOpen from '../../components/parents/HoldToOpen.jsx'
import ParentGateModal from '../../components/parents/ParentGateModal.jsx'
import PiperVoiceCard from '../../components/parents/PiperVoiceCard.jsx'
import { grantParentAccess, hasParentAccess, revokeParentAccess } from '../../components/parents/parentAccess.js'
import './Parents.css'

const SESSION_LABELS = {
  0: 'Sem limite',
  10: '10 min',
  20: '20 min',
  30: '30 min',
  45: '45 min',
}

const VOICE_LABELS = {
  0.8: 'Devagar',
  1: 'Normal',
  1.15: 'Rapidinha',
}

function formatLocalDate(timestamp) {
  if (!Number.isFinite(timestamp)) return ''
  try {
    return new Date(timestamp).toLocaleDateString('pt-BR')
  } catch {
    return ''
  }
}

function academyLevelCaption(game) {
  if (!game.plays) return 'Ainda não explorado'
  const levels = [...game.levelsCompleted].sort((a, b) => a - b)
  const playsLabel = `${game.plays} ${game.plays === 1 ? 'brincadeira' : 'brincadeiras'}`
  if (!levels.length) return `${playsLabel} · explorando o nível 1`
  return `${playsLabel} · ${levels.length === 1 ? 'nível' : 'níveis'} ${levels.join(', ')}`
}

function SettingSwitch({ icon: Icon, title, description, checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      className={`parent-setting ${disabled ? 'is-disabled' : ''}`.trim()}
      role="switch"
      aria-checked={checked}
      aria-label={title}
      onClick={onChange}
      disabled={disabled}
    >
      <span className="parent-setting__icon" aria-hidden="true">
        <Icon size={21} strokeWidth={2.4} />
      </span>
      <span className="parent-setting__text">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <span className={`parent-switch ${checked ? 'is-on' : ''}`.trim()} aria-hidden="true">
        <span className="parent-switch__knob" />
      </span>
    </button>
  )
}

function ParentsLock({ onUnlock }) {
  const [gateOpen, setGateOpen] = useState(false)
  return (
    <div className="game-content parents-content">
      <div className="parents-lock">
        <span className="parents-lock__icon" aria-hidden="true">
          <ShieldCheck size={46} strokeWidth={1.9} />
        </span>
        <h1>Área dos adultos</h1>
        <p>
          Esta parte do Mundinho é só para gente grande. Segure o botão e responda à continha para
          ajustar as preferências do Samuel.
        </p>
        <HoldToOpen
          label="Segure para abrir o painel"
          onComplete={() => setGateOpen(true)}
        />
        <ParentGateModal
          open={gateOpen}
          onClose={() => setGateOpen(false)}
          onSuccess={() => {
            setGateOpen(false)
            onUnlock()
          }}
        />
      </div>
    </div>
  )
}

export default function Parents() {
  const navigate = useNavigate()
  const {
    progress,
    settings,
    badges,
    completedWorlds,
    updateSettings,
    resetAll,
    saveState,
    storageAvailable,
  } = useApp()

  const [unlocked, setUnlocked] = useState(() => hasParentAccess())
  const [resetOpen, setResetOpen] = useState(false)
  const [keepSettings, setKeepSettings] = useState(true)
  const [notice, setNotice] = useState(null)

  const voiceSupported = audioService.speechSupported
  const soundSupported = audioService.soundSupported
  const piper = usePiperVoice()
  const narrationSupported = voiceSupported || (!PORTABLE && piper.supported)
  const caduSelected = !PORTABLE && isPiperVoice(settings.voiceName)
  const caduReady = ['downloaded', 'loading', 'ready'].includes(piper.status)
  const { voices, automaticLabel } = useVoices()
  const googleVoices = voices.filter(isGoogleFemaleVoice)
  const otherVoices = voices.filter((voice) => !isGoogleFemaleVoice(voice))
  const animalsKnown = ANIMALS.filter((animal) => progress.animalsDiscovered.includes(animal.id)).length
  const academy = academyStats(progress)
  const academyFavorites = [...academy.played]
    .sort((a, b) => b.plays - a.plays || (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
    .slice(0, 3)
  const academyLastPlayed = formatLocalDate(progress.academy?.lastPlayedAt)
  const voiceNote = PORTABLE
    ? 'Versão portátil: narração com as vozes do aparelho.'
    : !narrationSupported
      ? ''
      : caduSelected
        ? caduReady
          ? 'O Cadu fala aqui dentro; o texto não vai para a internet.'
          : 'Baixe o Cadu abaixo para ouvir a voz neural. Enquanto isso, a voz do aparelho narra.'
        : voices.length === 0
          ? 'O navegador ainda não informou vozes em português; ele usará a voz padrão.'
          : voices.some((voice) => voice.localService === false)
            ? 'As vozes marcadas como online precisam de internet. Se faltarem, o app usa a voz do aparelho.'
            : 'A qualidade e o timbre dependem das vozes instaladas no aparelho.'

  const unlock = () => {
    grantParentAccess()
    setUnlocked(true)
  }

  const toggle = (key) => {
    if (key === 'music' && !settings.sound) return
    updateSettings({ [key]: !settings[key] })
    if (key === 'sound' && !settings.sound) audioService.playSfx('pop')
  }

  const testVoice = () => {
    if (!narrationSupported) return
    if (!settings.voice) {
      updateSettings({ voice: true })
      audioService.setSettings({ voice: true })
    }
    audioService.speak('Oi, Samuel! Esta é a voz do Mundinho dos Animadinhos. Vamos brincar juntos?', {
      interrupt: true,
    })
  }

  const useCadu = () => {
    updateSettings({ voice: true, voiceName: PIPER_VOICE_ID })
    audioService.setSettings({ voice: true, voiceName: PIPER_VOICE_ID })
    setNotice('Voz Cadu escolhida para as brincadeiras.')
  }

  const testCadu = () => {
    if (!settings.voice) updateSettings({ voice: true })
    if (!caduSelected) updateSettings({ voiceName: PIPER_VOICE_ID })
    audioService.setSettings({ voice: true, voiceName: PIPER_VOICE_ID })
    audioService.speak('Oi, Samuel! Eu sou o Cadu. Vamos brincar com os Animadinhos?', {
      interrupt: true,
    })
  }

  const removeCadu = async () => {
    await piper.remove().catch(() => {})
    if (isPiperVoice(settings.voiceName)) {
      updateSettings({ voiceName: '' })
      audioService.setSettings({ voiceName: '' })
    }
    setNotice('Voz Cadu removida deste aparelho.')
  }

  const testSound = () => {
    if (!soundSupported) return
    if (!settings.sound) {
      updateSettings({ sound: true })
      audioService.setSettings({ sound: true })
    }
    audioService.playSfx('success')
  }

  const confirmReset = () => {
    resetAll({ keepSettings })
    setResetOpen(false)
    setNotice(keepSettings ? 'Progresso apagado. Os ajustes foram mantidos.' : 'Tudo foi apagado e os ajustes voltaram ao padrão.')
    audioService.playSfx('swoosh')
  }

  const leaveParents = () => {
    revokeParentAccess()
    navigate('/')
  }

  if (!unlocked) {
    return (
      <div className="game-page parents-page">
        <TopBar title="Área dos pais" emoji="🛡️" backTo="/" backLabel="Voltar para o início" />
        <ParentsLock onUnlock={unlock} />
      </div>
    )
  }

  return (
    <div className="game-page parents-page">
      <TopBar title="Área dos pais" emoji="🛡️" backTo="/" backLabel="Voltar para o início" showStars={false} />
      <div className="game-content parents-content">
        <div className="game-stage game-stage--top parents-stage">
          <section className="parents-hero">
            <span className="parents-hero__icon" aria-hidden="true">
              <ShieldCheck size={30} strokeWidth={2.1} />
            </span>
            <div className="parents-hero__text">
              <p className="parents-eyebrow">Painel da família</p>
              <h1>Olá, família do Samuel!</h1>
              <p>
                Ajuste os sons, o tempo de tela e acompanhe as conquistas. Tudo fica guardado apenas
                neste aparelho.
              </p>
            </div>
            <button type="button" className="btn btn--soft btn--small parents-leave" onClick={leaveParents}>
              <LogOut size={17} strokeWidth={2.6} aria-hidden="true" />
              Sair da área
            </button>
          </section>

          {notice ? (
            <div className="parents-notice anim-pop" role="status">
              <Check size={18} strokeWidth={3} aria-hidden="true" />
              {notice}
            </div>
          ) : null}

          <div className="parents-stats">
            <div className="parents-stat">
              <Star size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              <strong>{progress.stars}</strong>
              <span>estrelinhas</span>
            </div>
            <div className="parents-stat">
              <Trophy size={20} strokeWidth={2.2} aria-hidden="true" />
              <strong>{completedWorlds.length}</strong>
              <span>mundos completos</span>
            </div>
            <div className="parents-stat">
              <PawPrint size={20} strokeWidth={2.2} aria-hidden="true" />
              <strong>{animalsKnown}</strong>
              <span>animais descobertos</span>
            </div>
            <div className="parents-stat">
              <Images size={20} strokeWidth={2.2} aria-hidden="true" />
              <strong>{progress.drawings.length}</strong>
              <span>desenhos</span>
            </div>
            <div className="parents-stat">
              <Star size={19} strokeWidth={2.2} aria-hidden="true" />
              <strong>{badges.length}</strong>
              <span>conquistas</span>
            </div>
          </div>

          <section className="parents-section parents-academy" aria-labelledby="parents-academy-title">
            <div className="parents-section__head">
              <h2 id="parents-academy-title">
                <GraduationCap size={21} strokeWidth={2.4} aria-hidden="true" />
                Academia dos Animadinhos
              </h2>
              <span className="parents-section__hint">Dados só neste aparelho</span>
            </div>

            <p className="parents-section__text">
              Registro das brincadeiras da Academia, sem notas, diagnósticos ou comparações. Serve
              para acompanhar o que já foi explorado e as habilidades presentes em cada jogo.
            </p>

            <div className="parents-academy__summary" aria-label="Resumo da Academia">
              <div className="parents-academy__stat">
                <strong>
                  {academy.gamesPlayed}
                  <span>/10</span>
                </strong>
                <small>jogos explorados</small>
              </div>
              <div className="parents-academy__stat">
                <strong>
                  {academy.levelsCompleted}
                  <span>/30</span>
                </strong>
                <small>níveis concluídos</small>
              </div>
              <div className="parents-academy__stat">
                <strong>{academy.totalPlays}</strong>
                <small>brincadeiras</small>
              </div>
              <div className="parents-academy__stat">
                <strong>{academy.recentPlays}</strong>
                <small>últimos 7 dias</small>
              </div>
            </div>

            <div className="parents-academy__block">
              <h3>
                <BarChart3 size={17} strokeWidth={2.4} aria-hidden="true" />
                Evolução por atividade
              </h3>
              <ul className="parents-academy__games">
                {academy.games.map((game) => (
                  <li key={game.id} className={game.plays ? 'is-explored' : ''}>
                    <span className="parents-academy__game-emoji" aria-hidden="true">
                      {game.emoji}
                    </span>
                    <span className="parents-academy__game-info">
                      <strong>{game.title}</strong>
                      <small>{academyLevelCaption(game)}</small>
                    </span>
                    <span
                      className="parents-academy__stars"
                      aria-label={`${game.levelsCompleted.length} de 3 níveis concluídos`}
                    >
                      {[1, 2, 3].map((level) => (
                        <span
                          key={level}
                          className={game.levelsCompleted.includes(level) ? 'is-on' : ''}
                          aria-hidden="true"
                        >
                          ★
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="parents-academy__grid">
              <div className="parents-academy__block">
                <h3>
                  <Heart size={17} strokeWidth={2.4} aria-hidden="true" />
                  Atividades preferidas
                </h3>
                {academyFavorites.length ? (
                  <ul className="parents-academy__favorites">
                    {academyFavorites.map((game) => (
                      <li key={game.id}>
                        <span aria-hidden="true">{game.emoji}</span>
                        <strong>{game.title}</strong>
                        <small>
                          {game.plays} {game.plays === 1 ? 'vez' : 'vezes'}
                        </small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="parents-academy__empty">
                    As preferidas aparecem aqui conforme a criança explora os jogos.
                  </p>
                )}
              </div>

              <div className="parents-academy__block">
                <h3>
                  <Sparkles size={17} strokeWidth={2.4} aria-hidden="true" />
                  Habilidades trabalhadas
                </h3>
                {academy.skills.length ? (
                  <div className="parents-academy__skills">
                    {academy.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                ) : (
                  <p className="parents-academy__empty">
                    As habilidades aparecem conforme a criança explora os jogos.
                  </p>
                )}
              </div>

              <div className="parents-academy__block">
                <h3>
                  <Clock3 size={17} strokeWidth={2.4} aria-hidden="true" />
                  Frequência
                </h3>
                <dl className="parents-academy__freq">
                  <div>
                    <dt>Últimos 7 dias</dt>
                    <dd>{academy.recentPlays}</dd>
                  </div>
                  <div>
                    <dt>Total de brincadeiras</dt>
                    <dd>{academy.totalPlays}</dd>
                  </div>
                  <div>
                    <dt>Última visita</dt>
                    <dd>{academyLastPlayed || 'Ainda não visitou'}</dd>
                  </div>
                </dl>
              </div>

              <div className="parents-academy__block">
                <h3>
                  <Layers size={17} strokeWidth={2.4} aria-hidden="true" />
                  Turmas e níveis explorados
                </h3>
                <ul className="parents-academy__categories">
                  {academy.categories.map((category) => (
                    <li key={category.id}>
                      <span aria-hidden="true">{category.emoji}</span>
                      <span>
                        <strong>{category.title}</strong>
                        <small>
                          {category.explored} de {category.total}{' '}
                          {category.total === 1 ? 'jogo explorado' : 'jogos explorados'} ·{' '}
                          {category.plays} {category.plays === 1 ? 'brincadeira' : 'brincadeiras'}
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="parents-section" aria-labelledby="parents-settings-title">
            <div className="parents-section__head">
              <h2 id="parents-settings-title">
                <Gauge size={21} strokeWidth={2.4} aria-hidden="true" />
                Sons e voz
              </h2>
              <span className="parents-section__hint">Toque para ligar ou desligar</span>
            </div>

            <div className="parents-settings">
              <SettingSwitch
                icon={Volume2}
                title="Sons das brincadeiras"
                description={
                  soundSupported
                    ? 'Efeitos, notas e instrumentos'
                    : 'Este navegador não consegue tocar os sons'
                }
                checked={settings.sound}
                onChange={() => toggle('sound')}
                disabled={!soundSupported}
              />
              <SettingSwitch
                icon={Music}
                title="Música de fundo"
                description="Uma melodia suave enquanto brinca"
                checked={settings.music}
                onChange={() => toggle('music')}
                disabled={!settings.sound}
              />
              <SettingSwitch
                icon={Volume2}
                title="Voz que narra as brincadeiras"
                description={
                  narrationSupported
                    ? 'Fala em português do Brasil, com tom suave'
                    : 'Este navegador não tem voz disponível'
                }
                checked={settings.voice}
                onChange={() => toggle('voice')}
                disabled={!narrationSupported}
              />
            </div>

            <div className="parents-row">
              <span className="parents-row__label">
                <Gauge size={18} strokeWidth={2.4} aria-hidden="true" />
                Velocidade da voz
              </span>
              <div className="parents-segmented" role="group" aria-label="Velocidade da voz">
                {VOICE_RATES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    className={`parents-segment ${settings.voiceRate === rate ? 'is-active' : ''}`.trim()}
                    onClick={() => updateSettings({ voiceRate: rate })}
                    aria-pressed={settings.voiceRate === rate}
                  >
                    {VOICE_LABELS[rate] ?? `${rate}x`}
                  </button>
                ))}
              </div>
            </div>

            <div className="parents-row parents-row--voice">
              <label className="parents-row__label" htmlFor="parents-voice">
                <Mic size={18} strokeWidth={2.4} aria-hidden="true" />
                Voz da narração
              </label>
              <div className="parents-voice">
                <span className="parents-select-wrap">
                  <select
                    id="parents-voice"
                    className="parents-select"
                    value={settings.voiceName}
                    onChange={(event) => updateSettings({ voiceName: event.target.value })}
                    disabled={!narrationSupported}
                  >
                    <option value="">
                      Automática{automaticLabel ? ` (${automaticLabel})` : ''}
                    </option>
                    {!PORTABLE ? (
                      <optgroup label="Voz neural no aparelho">
                        <option value={PIPER_VOICE_ID} disabled={!piper.supported}>
                          {PIPER_VOICE_LABEL}
                          {piper.supported ? '' : ' (indisponível)'}
                        </option>
                      </optgroup>
                    ) : null}
                    {googleVoices.length ? (
                      <optgroup label="Google · vozes femininas">
                        {googleVoices.map((voice) => (
                          <option key={voice.voiceURI || voice.name} value={voice.name}>
                            {formatVoiceLabel(voice)}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                    {otherVoices.map((voice) => (
                      <option key={voice.voiceURI || voice.name} value={voice.name}>
                        {formatVoiceLabel(voice)}
                      </option>
                    ))}
                    {settings.voiceName &&
                    !isPiperVoice(settings.voiceName) &&
                    !voices.some((voice) => voice.name === settings.voiceName) ? (
                      <option value={settings.voiceName}>Voz escolhida (indisponível)</option>
                    ) : null}
                  </select>
                  <ChevronDown size={15} strokeWidth={2.6} aria-hidden="true" />
                </span>
                {voiceNote ? <small className="parents-voice__note">{voiceNote}</small> : null}
              </div>
            </div>

            {!PORTABLE ? (
              <PiperVoiceCard
                piper={piper}
                selected={caduSelected}
                onUse={useCadu}
                onTest={testCadu}
                onRemove={removeCadu}
              />
            ) : null}

            <div className="parents-tests">
              <button
                type="button"
                className="btn btn--soft btn--small"
                onClick={testVoice}
                disabled={!narrationSupported}
              >
                <Volume2 size={17} strokeWidth={2.6} aria-hidden="true" />
                Testar voz
              </button>
              <button
                type="button"
                className="btn btn--soft btn--small"
                onClick={testSound}
                disabled={!soundSupported}
              >
                <Music size={17} strokeWidth={2.6} aria-hidden="true" />
                Testar som
              </button>
              {!voiceSupported && piper.supported ? (
                <span className="parents-support-note">
                  <Info size={16} strokeWidth={2.4} aria-hidden="true" />
                  Sem voz do sistema: o Cadu pode narrar depois do download.
                </span>
              ) : !narrationSupported ? (
                <span className="parents-support-note">
                  <Info size={16} strokeWidth={2.4} aria-hidden="true" />
                  Sem voz neste navegador: o app continua funcionando com sons e visuais.
                </span>
              ) : null}
            </div>
          </section>

          <section className="parents-section" aria-labelledby="parents-time-title">
            <div className="parents-section__head">
              <h2 id="parents-time-title">
                <Timer size={21} strokeWidth={2.4} aria-hidden="true" />
                Tempo de tela
              </h2>
              <span className="parents-section__hint">Pausa para descansar</span>
            </div>

            <p className="parents-section__text">
              Depois do tempo escolhido, aparece a tela <strong>Hora de descansar</strong>. Só um
              adulto consegue liberar mais tempo, respondendo à continha.
            </p>

            <div className="parents-segmented parents-segmented--wide" role="group" aria-label="Limite de tempo por sessão">
              {SESSION_LIMITS.map((limit) => (
                <button
                  key={limit}
                  type="button"
                  className={`parents-segment ${settings.sessionLimit === limit ? 'is-active' : ''}`.trim()}
                  onClick={() => updateSettings({ sessionLimit: limit })}
                  aria-pressed={settings.sessionLimit === limit}
                >
                  {SESSION_LABELS[limit]}
                </button>
              ))}
            </div>

            <p className="parents-current-time">
              <Clock3 size={17} strokeWidth={2.4} aria-hidden="true" />
              {settings.sessionLimit
                ? `Limite atual: ${settings.sessionLimit} minutos por sessão.`
                : 'Sem limite de tempo configurado.'}
            </p>
          </section>

          <section className="parents-section" aria-labelledby="parents-data-title">
            <div className="parents-section__head">
              <h2 id="parents-data-title">
                <Database size={21} strokeWidth={2.4} aria-hidden="true" />
                Dados e privacidade
              </h2>
            </div>

            <ul className="parents-data">
              <li>
                {storageAvailable ? <Wifi size={18} strokeWidth={2.4} aria-hidden="true" /> : <WifiOff size={18} strokeWidth={2.4} aria-hidden="true" />}
                <span>
                  {storageAvailable
                    ? 'O progresso é salvo automaticamente neste aparelho.'
                    : 'O armazenamento não está disponível: o progresso não será guardado ao fechar.'}
                </span>
                {saveState === 'saved' ? <span className="parents-saved">salvo</span> : null}
              </li>
              <li>
                <ShieldCheck size={18} strokeWidth={2.4} aria-hidden="true" />
                <span>Sem anúncios, compras, chat, links externos ou coleta de dados pessoais.</span>
              </li>
              <li>
                <Info size={18} strokeWidth={2.4} aria-hidden="true" />
                <span>
                  O app funciona offline depois da primeira visita. Personagens e sons foram criados
                  para o Mundinho.
                </span>
              </li>
            </ul>

            <div className="parents-danger">
              <div className="parents-danger__text">
                <strong>Recomeçar do zero</strong>
                <span>Apaga estrelinhas, conquistas, desenhos e visitas do Samuel.</span>
              </div>
              <button
                type="button"
                className="btn parents-danger__button"
                onClick={() => setResetOpen(true)}
              >
                <Trash2 size={18} strokeWidth={2.5} aria-hidden="true" />
                Apagar progresso
              </button>
            </div>
          </section>

          <div className="parents-footer">
            <button type="button" className="btn btn--soft btn--small" onClick={() => navigate('/')}>
              <RotateCcw size={17} strokeWidth={2.5} aria-hidden="true" />
              Voltar para o início
            </button>
          </div>
        </div>
      </div>

      {resetOpen ? (
        <div className="parent-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="parent-modal__backdrop" onClick={() => setResetOpen(false)} aria-hidden="true" />
          <div className="parent-modal__card parents-reset">
            <span className="parents-reset__emoji" aria-hidden="true">🧹</span>
            <h2 id="reset-title" className="parent-modal__title">
              Apagar o progresso?
            </h2>
            <p className="parent-modal__text">
              Esta ação não pode ser desfeita. As estrelinhas e conquistas do Samuel serão apagadas.
            </p>
            <button
              type="button"
              className={`parents-keep ${keepSettings ? 'is-on' : ''}`.trim()}
              onClick={() => setKeepSettings((current) => !current)}
              aria-pressed={keepSettings}
            >
              <span className={`parent-switch ${keepSettings ? 'is-on' : ''}`.trim()} aria-hidden="true">
                <span className="parent-switch__knob" />
              </span>
              Manter os ajustes de som, voz e tempo
            </button>
            <div className="parents-reset__actions">
              <button type="button" className="btn parents-danger__button" onClick={confirmReset}>
                Sim, apagar
              </button>
              <button type="button" className="btn btn--soft" onClick={() => setResetOpen(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
