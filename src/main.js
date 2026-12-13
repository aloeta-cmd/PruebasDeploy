import './style.css'

// __BUILD_TIME__ lo reemplaza Vite al compilar (ver vite.config.js).
document.querySelector('#info').innerHTML =
  `Compilado por Vite el <code>${__BUILD_TIME__}</code> (UTC).`

let clics = 0
const btn = document.querySelector('#btn')
btn.addEventListener('click', () => {
  clics += 1
  btn.textContent = `Clics: ${clics}`
})
