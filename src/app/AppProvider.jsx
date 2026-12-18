import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  STORAGE_KEY,
  addStars,
  completeActivity,
  completeAdventure,
  createDefaultProgress,
  discoverAnimal,
  getEarnedBadges,
  normalizeProgress,
  removeDrawing as removeDrawingService,
  resetProgress as resetProgressService,
  saveDrawing as saveDrawingService,
  startActivity,
  updateSettings as updateSettingsService,
} from '../services/progress/progressService.js'
import { appStorage } from '../services/storage/storage.js'
import { audioService } from '../services/audio/audioService.js'
import { isPiperVoice } from '../services/audio/piper/constants.js'
import { completeAcademyLevel, recordAcademyPlay } from '../services/progress/academyProgress.js'
import { createId } from '../utils/format.js'
import { PORTABLE } from './buildMode.js'

const AppContext = createContext(null)

const initialProgress = () => {
  const stored = appStorage.readJson(STORAGE_KEY, null)
  const progress = stored ? normalizeProgress(stored) : createDefaultProgress()
  // A build portátil não leva o Cadu: uma preferência antiga volta para a
  // voz automática do aparelho.
  if (PORTABLE && isPiperVoice(progress.settings.voiceName)) {
    return {
      ...progress,
      settings: { ...progress.settings, voiceName: '' },
    }
  }
  return progress
}

export function AppProvider({ children }) {
  const [progress, setProgress] = useState(initialProgress)
  const [starBurst, setStarBurst] = useState(null)
  const [saveState, setSaveState] = useState('idle')
  const burstTimer = useRef(null)

  // Persiste a cada mudança. O estado da sessão nunca quebra se o storage falhar.
  useEffect(() => {
    const ok = appStorage.writeJson(STORAGE_KEY, progress)
    setSaveState(ok ? 'saved' : 'error')
  }, [progress])

  useEffect(() => {
    audioService.setSettings(progress.settings)
  }, [progress.settings])

  useEffect(() => {
    const unlock = () => audioService.unlock()
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(
    () => () => {
      if (burstTimer.current) window.clearTimeout(burstTimer.current)
    },
    [],
  )

  const announceStars = useCallback((amount) => {
    if (!amount || amount <= 0) return
    setStarBurst({ id: `${Date.now()}-${Math.random()}`, amount })
    if (burstTimer.current) window.clearTimeout(burstTimer.current)
    burstTimer.current = window.setTimeout(() => setStarBurst(null), 2100)
  }, [])

  const awardStars = useCallback(
    (amount = 1) => {
      setProgress((previous) => addStars(previous, amount))
      announceStars(amount)
    },
    [announceStars],
  )

  const startWorld = useCallback((worldId) => {
    setProgress((previous) => startActivity(previous, worldId))
  }, [])

  const finishWorld = useCallback(
    (worldId, bonus = 2) => {
      setProgress((previous) => addStars(completeActivity(previous, worldId), bonus))
      announceStars(bonus)
    },
    [announceStars],
  )

  const recordAnimal = useCallback((animalId) => {
    setProgress((previous) => discoverAnimal(previous, animalId))
  }, [])

  const startAcademy = useCallback((gameId, level) => {
    setProgress((previous) => recordAcademyPlay(previous, gameId, level))
  }, [])

  const finishAcademy = useCallback(
    (gameId, level, bonus = 3) => {
      setProgress((previous) => addStars(completeAcademyLevel(previous, gameId, level), bonus))
      announceStars(bonus)
    },
    [announceStars],
  )

  const finishAdventure = useCallback(
    (adventureId, bonus = 3) => {
      setProgress((previous) =>
        addStars(completeActivity(completeAdventure(previous, adventureId), 'aventuras'), bonus),
      )
      announceStars(bonus)
    },
    [announceStars],
  )

  const saveDrawing = useCallback((dataUrl, templateId = 'livre') => {
    const drawing = {
      id: createId('desenho'),
      dataUrl,
      template: templateId,
      createdAt: Date.now(),
    }
    setProgress((previous) => saveDrawingService(previous, drawing))
    return drawing
  }, [])

  const deleteDrawing = useCallback((drawingId) => {
    setProgress((previous) => removeDrawingService(previous, drawingId))
  }, [])

  const updateSettings = useCallback((patch) => {
    setProgress((previous) => updateSettingsService(previous, patch))
  }, [])

  const resetAll = useCallback(({ keepSettings = true } = {}) => {
    setProgress((previous) => resetProgressService(previous, { keepSettings }))
    setStarBurst(null)
  }, [])

  const badges = useMemo(() => getEarnedBadges(progress), [progress])
  const completedWorlds = useMemo(
    () => Object.entries(progress.activities).filter(([, activity]) => activity.completed).map(([id]) => id),
    [progress.activities],
  )
  const isWorldCompleted = useCallback(
    (worldId) => progress.activities[worldId]?.completed === true,
    [progress.activities],
  )

  const value = useMemo(
    () => ({
      progress,
      settings: progress.settings,
      starBurst,
      badges,
      completedWorlds,
      isWorldCompleted,
      saveState,
      storageAvailable: appStorage.isAvailable(),
      awardStars,
      startWorld,
      finishWorld,
      recordAnimal,
      startAcademy,
      finishAcademy,
      finishAdventure,
      saveDrawing,
      deleteDrawing,
      updateSettings,
      resetAll,
    }),
    [
      progress,
      starBurst,
      badges,
      completedWorlds,
      isWorldCompleted,
      saveState,
      awardStars,
      startWorld,
      finishWorld,
      recordAnimal,
      startAcademy,
      finishAcademy,
      finishAdventure,
      saveDrawing,
      deleteDrawing,
      updateSettings,
      resetAll,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp precisa estar dentro de <AppProvider>')
  return context
}
