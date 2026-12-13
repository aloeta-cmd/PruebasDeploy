# PruebasDeploy · Curso práctico de despliegues

[![Desplegar a Pages](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/deploy.yml/badge.svg)](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/deploy.yml)
[![Pruebas](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/pruebas.yml/badge.svg)](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/pruebas.yml)
[![Calidad (Lighthouse)](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/calidad.yml/badge.svg)](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/calidad.yml)
[![CodeQL](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/codeql.yml/badge.svg)](https://github.com/aloeta-cmd/PruebasDeploy/actions/workflows/codeql.yml)

Curso en español sencillo para **entender cómo se despliega una web con GitHub Pages y GitHub Actions**, paso a paso. El propio sitio es el proyecto del curso: cada lección lo cambió, lo compiló y lo publicó.

**Sitio:** https://aloeta-cmd.github.io/PruebasDeploy/ (instalable como app)

## Contenido

| Módulo | Lecciones |
|---|---|
| Fundamentos | 1 Pages desde una rama · 2 Workflow propio · 3 Build con Vite · 4 Versiones · 5 Rollback · 6 Fallos a propósito · 7 Entornos y aprobación · 8 Vistas previas en PR |
| Automatización y calidad | 9 Cron · 10 Matriz de builds · 11 Reutilizar · 12 Lighthouse CI y CodeQL · 13 Secrets y variables |
| Escala | 14 Web instalable (PWA) · 15 Plantillas versionadas para otros repos |

Cada versión tiene su [Release](https://github.com/aloeta-cmd/PruebasDeploy/releases) con notas.

## Piezas reutilizables (`@v1`)

Este repo publica piezas que **cualquier otro repo** puede usar sin copiar nada.

### Desplegar un sitio en Pages (5 líneas)

En el otro repo, crea `.github/workflows/pages.yml`:

```yaml
on: { push: { branches: [main] } }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  pages:
    uses: aloeta-cmd/PruebasDeploy/.github/workflows/pages.yml@v1
```

Y en ese repo: **Settings → Pages → Source = GitHub Actions**. Para un sitio Vite que no esté en la raíz del dominio, recuerda poner `base: '/<nombre-del-repo>/'` en `vite.config.js`.

Opciones (`with:`):

| Entrada | Por defecto | Para qué |
|---|---|---|
| `node-version` | `lts/*` | Versión de Node.js |
| `comando-build` | `npm run build` | Comando que compila |
| `carpeta` | `dist` | Carpeta que se publica |
| `ref` | *(el del evento)* | Tag o commit a publicar (rollback) |
| `historial-completo` | `false` | Descargar tags, para `git describe` |

Salida: `url`, la dirección del sitio publicado.

### Tests en varias versiones de Node

```yaml
jobs:
  pruebas:
    uses: aloeta-cmd/PruebasDeploy/.github/workflows/pruebas-node.yml@v1
    with:
      versiones: '["22", "24", "26"]'
```

### Solo el build, dentro de tu propio job

```yaml
- uses: actions/checkout@v7
- uses: aloeta-cmd/PruebasDeploy/.github/actions/despliegue-pages@v1
  with:
    comando-build: npm run build
    carpeta: dist
# …y después, en un job con environment github-pages: actions/deploy-pages@v5
```

### Política de versiones

- **`v1`** es una etiqueta *móvil*: apunta siempre a la última versión compatible de las piezas. Se mueve con cada mejora que no rompe nada.
- Si un cambio **rompe** la forma de usarlas (por ejemplo, renombrar una entrada), se publica como **`v2`** y `v1` se queda donde estaba.
- Para fijar una versión exacta e inmutable, usa el SHA del commit (`@<sha>`) o un tag del curso (`@v0.9.0`).

## Trabajar en local

```bash
npm ci            # dependencias exactas
npm run dev       # servidor de desarrollo
npm test          # tests (node --test)
npm run build     # compila a dist/
npm run preview   # sirve dist/ como en producción
```

## Estructura

```
.github/
  actions/despliegue-pages/   acción compuesta pública (@v1)
  actions/preparar-node/      acción compuesta interna (Node + npm ci)
  workflows/pages.yml         plantilla reutilizable: build + deploy (@v1)
  workflows/pruebas-node.yml  plantilla reutilizable: matriz de tests (@v1)
  workflows/deploy.yml        despliegue del curso (push, manual, rollback)
  workflows/…                 cron, PR, calidad, CodeQL, aprobación
pwa/sw.js                     plantilla del service worker
src/                          código del sitio
test/                         tests
vite.config.js                versión, estado del día, manifest y service worker
```
