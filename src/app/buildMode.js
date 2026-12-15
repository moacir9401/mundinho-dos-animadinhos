/**
 * Build portátil: um único index.html, aberto por file://, sem servidor.
 * A voz Cadu fica de fora porque Worker, WASM e Cache Storage não funcionam
 * nesse modo; as vozes do aparelho continuam disponíveis.
 */
export const PORTABLE =
  typeof __MUNDINHO_PORTABLE__ !== 'undefined' ? __MUNDINHO_PORTABLE__ : false
