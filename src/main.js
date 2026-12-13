import './style.css'
import { saludo } from './saludo.js' // ✅ Lección 6: ahora sí existe
import { textoOrigen, textoClics } from './textos.js' // Lección 10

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
