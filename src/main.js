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
