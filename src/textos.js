// Lección 10: funciones "puras" (misma entrada → misma salida), fáciles de probar.

const ORIGENES = {
  schedule: 'el cron diario ⏰',
  push: 'un push',
  workflow_dispatch: 'un lanzamiento manual',
  local: 'una compilación local',
}

/** Traduce el evento de GitHub Actions a una frase en español. */
export function textoOrigen(evento) {
  return ORIGENES[evento] ?? evento ?? 'desconocido'
}

/** Texto del botón: "Clic: 1" en singular, "Clics: N" en plural. */
export function textoClics(n) {
  return n === 1 ? 'Clic: 1' : `Clics: ${n}`
}
