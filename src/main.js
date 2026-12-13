import './style.css'
import { saludo } from './saludo.js' // ✅ Lección 6: ahora sí existe
import { textoOrigen, textoClics } from './textos.js' // Lección 10
import './curso.js' // v1.0.0: buscador, minicuestionarios y progreso

// __BUILD_INFO__ lo reemplaza Vite al compilar (ver vite.config.js).
const info = __BUILD_INFO__
document.querySelector('#info').innerHTML =
  `Versión <strong class="version">${info.version}</strong> · commit <code>${info.commit}</code>` +
  ` · compilado <code>${info.fecha}</code> (UTC) · <a href="version.json">version.json</a>`

let clics = 0
const btn = document.querySelector('#btn')
btn.addEventListener('click', () => {
  clics += 1
  btn.textContent = textoClics(clics)
})

document.querySelector('#saludo').textContent = saludo

// Lección 9: estado del día (lo regenera el cron diario).
const estado = __ESTADO__
document.querySelector('#estado').innerHTML =
  `Hoy es <strong>${estado.diaSemana} ${estado.fecha}</strong>, día ${estado.diasDeCurso} del curso. ` +
  `Esta página la generó <strong>${textoOrigen(estado.lanzadoPor)}</strong>. ` +
  `<a href="estado.json">estado.json</a>`

// Lección 13: texto que viene de una VARIABLE de configuración de GitHub (vars.MENSAJE_BIENVENIDA),
// incrustado al compilar. Nunca se hace esto con un SECRET: todo lo que va en la web es público.
document.querySelector('#mensaje-variable').textContent =
  import.meta.env.VITE_MENSAJE_BIENVENIDA || '(vacío: esta copia se compiló sin la variable)'

// Lección 14: PWA. Nombre de la caché de esta versión (lo calcula vite.config.js).
const cacheActual = document.querySelector('#cache-actual')
if (cacheActual) cacheActual.textContent = __CACHE__

// Registrar el service worker (solo en la web compilada, no en "npm run dev").
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  let pidioActualizar = false

  window.addEventListener('load', async () => {
    const registro = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)

    // ¿Ya había una versión nueva esperando de una visita anterior?
    if (registro.waiting && navigator.serviceWorker.controller) mostrarAviso(registro.waiting)

    // ¿Aparece una versión nueva mientras la página está abierta?
    registro.addEventListener('updatefound', () => {
      const nuevo = registro.installing
      nuevo?.addEventListener('statechange', () => {
        // "installed" + ya había un service worker controlando = es una ACTUALIZACIÓN.
        if (nuevo.state === 'installed' && navigator.serviceWorker.controller) mostrarAviso(nuevo)
      })
    })

    // Al volver a la pestaña o a la app instalada, comprobar si hay versión nueva.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registro.update()
    })
  })

  // Cuando el service worker nuevo toma el control, recargar UNA vez,
  // pero solo si fue porque pulsaste "Actualizar" (no en la primera visita).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (pidioActualizar) {
      pidioActualizar = false
      location.reload()
    }
  })

  function mostrarAviso(swEsperando) {
    const aviso = document.querySelector('#aviso-version')
    aviso.hidden = false
    document.querySelector('#btn-actualizar').addEventListener('click', () => {
      pidioActualizar = true
      swEsperando.postMessage({ tipo: 'ACTIVAR_YA' })
    }, { once: true })
    document.querySelector('#btn-cerrar-aviso').addEventListener('click', () => { aviso.hidden = true }, { once: true })
  }
}
