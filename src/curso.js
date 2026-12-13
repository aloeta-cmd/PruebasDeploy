// v1.0.0: interacción del curso. Buscador, minicuestionarios y progreso guardado.
import { coincide, ordenEstable, resumenProgreso } from './busqueda.js'
import { CUESTIONARIOS } from './cuestionarios.js'

const CLAVE = 'pruebasdeploy:progreso:v1'
const $ = (sel, raiz = document) => raiz.querySelector(sel)
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)]

// --- Progreso (solo en este navegador; si el almacenamiento falla, se sigue sin él) ---
function leerProgreso() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || {} } catch { return {} }
}
function guardarProgreso(progreso) {
  try { localStorage.setItem(CLAVE, JSON.stringify(progreso)) } catch { /* modo privado, etc. */ }
}
let progreso = leerProgreso()

const lecciones = $$('details.leccion[data-leccion]')
const idsDe = (raiz) => $$('details.leccion[data-leccion]', raiz).map((d) => d.dataset.leccion)

function pintarProgreso() {
  for (const d of lecciones) {
    const hecha = progreso[d.dataset.leccion] === true
    d.classList.toggle('hecha', hecha)
    const marca = $('.estado-leccion', d)
    if (marca) marca.textContent = hecha ? 'Completada' : ''
  }
  const total = resumenProgreso(progreso, idsDe(document))
  for (const el of $$('[data-progreso-texto]')) el.textContent = `${total.hechas}/${total.total}`
  for (const barra of $$('[data-progreso-barra]')) {
    barra.style.setProperty('--avance', `${total.porcentaje}%`)
    barra.setAttribute('aria-valuenow', String(total.porcentaje))
    barra.setAttribute('aria-valuetext', `${total.hechas} de ${total.total} lecciones completadas`)
  }
  for (const modulo of $$('.modulo')) {
    const r = resumenProgreso(progreso, idsDe(modulo))
    const el = $('[data-progreso-modulo]', modulo)
    if (el) el.textContent = `${r.hechas}/${r.total} completadas`
  }
}

// --- Minicuestionarios ---
function crearCuestionario(contenedor) {
  const id = contenedor.dataset.leccion
  const preguntas = CUESTIONARIOS[id]
  if (!preguntas) return
  const form = document.createElement('form')
  form.className = 'quiz-form'
  form.noValidate = true
  form.innerHTML = `<p class="quiz-titulo">Comprueba lo aprendido</p>`

  preguntas.forEach((pregunta, i) => {
    const nombre = `q-${id}-${i}`
    const fieldset = document.createElement('fieldset')
    fieldset.className = 'pregunta'
    const leyenda = document.createElement('legend')
    leyenda.textContent = `${i + 1}. ${pregunta.p}`
    fieldset.append(leyenda)
    for (const indice of ordenEstable(pregunta.o.length, pregunta.p)) {
      const etiqueta = document.createElement('label')
      etiqueta.className = 'opcion'
      const radio = document.createElement('input')
      radio.type = 'radio'
      radio.name = nombre
      radio.value = String(indice)
      etiqueta.append(radio, document.createTextNode(` ${pregunta.o[indice]}`))
      fieldset.append(etiqueta)
    }
    const feedback = document.createElement('p')
    feedback.className = 'feedback'
    feedback.setAttribute('aria-live', 'polite')
    fieldset.append(feedback)
    form.append(fieldset)
  })

  const acciones = document.createElement('div')
  acciones.className = 'quiz-acciones'
  acciones.innerHTML = `<button type="submit" class="boton boton-primario">Comprobar</button>
    <button type="reset" class="boton">Reintentar</button>
    <p class="quiz-resultado" aria-live="polite"></p>`
  form.append(acciones)

  form.addEventListener('submit', (evento) => {
    evento.preventDefault()
    let aciertos = 0
    preguntas.forEach((pregunta, i) => {
      const fieldset = form.querySelectorAll('fieldset')[i]
      const elegida = form.querySelector(`input[name="q-${id}-${i}"]:checked`)
      const feedback = $('.feedback', fieldset)
      fieldset.classList.remove('bien', 'mal')
      if (!elegida) {
        feedback.textContent = 'Elige una respuesta.'
        return
      }
      const bien = Number(elegida.value) === pregunta.correcta
      if (bien) aciertos++
      fieldset.classList.add(bien ? 'bien' : 'mal')
      feedback.textContent = `${bien ? '✓ Correcto.' : '✗ No exactamente.'} ${pregunta.e}`
    })
    const resultado = $('.quiz-resultado', form)
    if (aciertos === preguntas.length) {
      resultado.textContent = '¡Lección completada! Tu progreso se guarda en este navegador.'
      progreso = { ...progreso, [id]: true }
      guardarProgreso(progreso)
      pintarProgreso()
    } else {
      resultado.textContent = `${aciertos} de ${preguntas.length} correctas. Repasa la explicación y vuelve a intentarlo.`
    }
  })
  form.addEventListener('reset', () => {
    for (const f of form.querySelectorAll('fieldset')) {
      f.classList.remove('bien', 'mal')
      $('.feedback', f).textContent = ''
    }
    $('.quiz-resultado', form).textContent = ''
  })
  contenedor.append(form)
}
$$('.quiz[data-leccion]').forEach(crearCuestionario)

// --- Buscador: lecciones y glosario a la vez ---
const buscador = $('#buscar')
const estadoBusqueda = $('#resultado-busqueda')
const terminos = $$('.termino')

function buscar() {
  const consulta = buscador.value
  const activa = consulta.trim() !== ''
  let nLecciones = 0
  for (const d of lecciones) {
    const ok = coincide(d.textContent, consulta)
    d.hidden = !ok
    if (ok) nLecciones++
    if (activa) d.open = ok
  }
  for (const modulo of $$('.modulo')) {
    modulo.hidden = activa && idsDe(modulo).every((id) => $(`details[data-leccion="${id}"]`).hidden)
  }
  let nTerminos = 0
  for (const t of terminos) {
    const ok = coincide(t.textContent, consulta)
    t.hidden = !ok
    if (ok) nTerminos++
  }
  document.body.classList.toggle('buscando', activa)
  estadoBusqueda.textContent = activa
    ? (nLecciones + nTerminos === 0
      ? `Nada coincide con «${consulta.trim()}». Prueba con otra palabra, como «rollback» o «cache».`
      : `${nLecciones} ${nLecciones === 1 ? 'lección' : 'lecciones'} y ${nTerminos} ${nTerminos === 1 ? 'término' : 'términos'} del glosario`)
    : ''
}
if (buscador) {
  buscador.addEventListener('input', buscar)
  buscador.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { buscador.value = ''; buscar() }
  })
  // Atajo: "/" lleva al buscador (si no estás escribiendo en otro campo).
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName ?? '')) {
      e.preventDefault()
      buscador.focus()
    }
  })
}

// --- Abrir la lección del enlace (#leccion-5) ---
function abrirDesdeHash() {
  const destino = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
  if (destino && destino.matches('details.leccion')) {
    destino.open = true
    destino.scrollIntoView({ block: 'start' })
  }
}
window.addEventListener('hashchange', abrirDesdeHash)
abrirDesdeHash()

// --- Borrar el progreso ---
$('#borrar-progreso')?.addEventListener('click', () => {
  progreso = {}
  guardarProgreso(progreso)
  pintarProgreso()
})

pintarProgreso()
