import { defineConfig } from 'vite'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// Pregunta algo a git; si falla (p. ej. sin historial), usa un valor por defecto.
function git(args, porDefecto) {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return porDefecto
  }
}

// Lección 4: datos de versión calculados EN EL MOMENTO DE COMPILAR.
const info = {
  // "v0.1.0" si el commit tiene ese tag; "v0.1.0-2-gabc1234" si hay 2 commits después.
  // --match: solo tags semver completos (v0.9.0), no los "mayores" móviles como v1 (v0.9.0).
  version: git('describe --tags --always --match "v[0-9]*.[0-9]*.[0-9]*"', 'sin-version'),
  commit: git('rev-parse --short HEAD', 'desconocido'),
  fecha: new Date().toISOString(), // UTC
}

// Lección 9: "estado del día". Cambia cada día, así que el cron diario lo regenera.
const ahora = new Date()
const inicioCurso = Date.UTC(2026, 11, 12) // 12-dic-2026, día de la lección 1
const estado = {
  fecha: ahora.toISOString().slice(0, 10),
  diaSemana: ahora.toLocaleDateString('es', { weekday: 'long', timeZone: 'UTC' }),
  diasDeCurso: Math.floor((ahora - inicioCurso) / 86400000) + 1,
  // Quién lanzó el build: "schedule" (cron), "push", "workflow_dispatch"… o "local".
  lanzadoPor: process.env.GITHUB_EVENT_NAME || 'local',
}

// Lección 14: nombre de la caché del service worker = versión + momento del build.
// Ej.: "pruebasdeploy-v0.8.0-20261213T070512Z".
const nombreCache = `pruebasdeploy-${info.version}-${info.fecha.replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')}`

// Lección 14: genera manifest.webmanifest y sw.js con las rutas del "base" real.
function pwa() {
  let base = '/'
  return {
    name: 'pwa',
    enforce: 'post',
    configResolved(config) { base = config.base },
    generateBundle(_opciones, bundle) {
      // El MANIFEST le dice al navegador cómo instalar la web como una app.
      const manifest = {
        name: 'Curso de despliegues · PruebasDeploy',
        short_name: 'Despliegues',
        description: 'Curso práctico de despliegues con GitHub Pages y GitHub Actions.',
        lang: 'es',
        start_url: base,          // qué se abre al pulsar el icono
        scope: base,              // qué rutas forman parte de la app
        display: 'standalone',    // ventana propia, sin barra del navegador
        background_color: '#fafaf9',
        theme_color: '#0969da',
        icons: [
          { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      }
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(manifest, null, 2) + '\n' })

      // El SERVICE WORKER: la plantilla pwa/sw.js con la caché y la lista de archivos.
      const precache = [
        './',
        'manifest.webmanifest',
        'iconos/icono.svg',
        'iconos/icono-192.png',
        ...Object.keys(bundle).filter((archivo) => archivo.startsWith('assets/')),
      ]
      const sw = readFileSync(new URL('./pwa/sw.js', import.meta.url), 'utf8')
        .replace('__CACHE__', nombreCache)
        .replace('__PRECACHE__', JSON.stringify(precache, null, 2))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw })
    },
  }
}

export default defineConfig({
  // La web vive en https://aloeta-cmd.github.io/PruebasDeploy/
  base: '/PruebasDeploy/',
  define: {
    // Se "incrusta" en el JavaScript compilado.
    __BUILD_INFO__: JSON.stringify(info),
    __ESTADO__: JSON.stringify(estado),
    __CACHE__: JSON.stringify(nombreCache),
  },
  plugins: [
    pwa(),
    {
      // Genera dist/version.json con los mismos datos.
      name: 'version-json',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify(info, null, 2) + '\n',
        })
        this.emitFile({
          type: 'asset',
          fileName: 'estado.json',
          source: JSON.stringify(estado, null, 2) + '\n',
        })
      },
    },
  ],
})
