export function createId(prefix = 'id', random = Math.random) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(random() * 1e6).toString(36)}`
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(timestamp) {
  if (!timestamp) return '—'
  try {
    return dateFormatter.format(new Date(timestamp))
  } catch {
    return '—'
  }
}
