const ACCESS_KEY = 'mundinho-dos-animadinhos:parent-access'

/** A liberação vale somente para esta aba/sessão e não guarda nenhum dado pessoal. */
export function hasParentAccess() {
  try {
    return window.sessionStorage.getItem(ACCESS_KEY) === 'granted'
  } catch {
    return false
  }
}

export function grantParentAccess() {
  try {
    window.sessionStorage.setItem(ACCESS_KEY, 'granted')
  } catch {
    /* sessão sem storage: a área ainda pode ser aberta nesta navegação */
  }
}

export function revokeParentAccess() {
  try {
    window.sessionStorage.removeItem(ACCESS_KEY)
  } catch {
    /* ignora */
  }
}
