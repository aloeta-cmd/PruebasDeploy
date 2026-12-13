import { defineConfig } from 'vite'
import { execSync } from 'node:child_process'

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
  version: git('describe --tags --always', 'sin-version'),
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

export default defineConfig({
  // La web vive en https://aloeta-cmd.github.io/PruebasDeploy/
  base: '/PruebasDeploy/',
  define: {
    // Se "incrusta" en el JavaScript compilado.
    __BUILD_INFO__: JSON.stringify(info),
    __ESTADO__: JSON.stringify(estado),
  },
  plugins: [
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
