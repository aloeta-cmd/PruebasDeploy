// v1.0.0: funciones puras del buscador y del progreso (probadas en test/busqueda.test.js).

/** Minúsculas y sin tildes: "Lección" → "leccion". Así buscar "leccion" encuentra "Lección". */
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/** ¿El texto contiene TODAS las palabras de la consulta (en cualquier orden)? */
export function coincide(texto, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return true
  const t = normalizar(texto)
  return palabras.every((p) => t.includes(p))
}

/** Orden "barajado" pero ESTABLE (siempre igual para la misma semilla). */
export function ordenEstable(cantidad, semilla) {
  let h = 2166136261
  for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  const indices = [...Array(cantidad).keys()]
  for (let i = indices.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0
    const j = h % (i + 1)
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  return indices
}

/** Cuántas de las lecciones indicadas están completadas, y el porcentaje. */
export function resumenProgreso(progreso, ids) {
  const hechas = ids.filter((id) => progreso?.[id] === true).length
  return { hechas, total: ids.length, porcentaje: ids.length ? Math.round((hechas / ids.length) * 100) : 0 }
}
