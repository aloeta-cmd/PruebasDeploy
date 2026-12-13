import './style.css'
import { saludo } from './saludo.js' // ✅ Lección 6: ahora sí existe

// __BUILD_INFO__ lo reemplaza Vite al compilar (ver vite.config.js).
const info = __BUILD_INFO__
document.querySelector('#info').innerHTML =
  `Versión <strong class="version">${info.version}</strong> · commit <code>${info.commit}</code>` +
  ` · compilado <code>${info.fecha}</code> (UTC) · <a href="version.json">version.json</a>`

let clics = 0
const btn = document.querySelector('#btn')
btn.addEventListener('click', () => {
  clics += 1
  btn.textContent = `Clics: ${clics}`
})

document.querySelector('#saludo').textContent = saludo

// Lección 9: estado del día (lo regenera el cron diario).
const estado = __ESTADO__
const origen = { schedule: 'el cron diario ⏰', push: 'un push', workflow_dispatch: 'un lanzamiento manual', local: 'una compilación local' }
document.querySelector('#estado').innerHTML =
  `Hoy es <strong>${estado.diaSemana} ${estado.fecha}</strong>, día ${estado.diasDeCurso} del curso. ` +
  `Esta página la generó <strong>${origen[estado.lanzadoPor] ?? estado.lanzadoPor}</strong>. ` +
  `<a href="estado.json">estado.json</a>`
