# PruebasDeploy

Proyecto de **aprendizaje y pruebas de despliegue en GitHub** (GitHub Pages + GitHub Actions). El objetivo no es el sitio en sí, sino que el usuario **vea y entienda cómo funcionan los despliegues**, paso a paso.

## Qué enseñar (con ejemplos reales y explicaciones en español sencillo)
1. Despliegue simple: Pages desde una rama (HTML estático).
2. Despliegue con GitHub Actions: workflow, jobs, logs, artefactos, estado verde/rojo.
3. Sitio con build (Vite): compilar en Actions y publicar `dist/`.
4. Versiones: tags semver (v0.1.0…), GitHub Releases con notas, versión visible en la página y `version.json` (`git describe --tags`, commit corto, fecha UTC).
5. Rollback: volver a publicar una versión anterior (re-run de un workflow o despliegue desde un tag).
6. Fallos a propósito: un build roto, ver el error en Actions y arreglarlo.
7. Entornos y protecciones: environment `github-pages`, despliegue manual (`workflow_dispatch`), aprobación.
8. Opcional: previews por rama/PR y comparación con Cloudflare Pages.

## Forma de trabajar
- Ir por lecciones cortas: hacer el cambio, desplegar, y explicar al usuario qué pasó y dónde verlo en GitHub (pestañas Actions, Deployments, Releases, Settings → Pages).
- Repo **público** `aloeta-cmd/PruebasDeploy` (Pages gratis lo requiere). El usuario autorizó crear este repo y hacer push a él para las pruebas. No tocar otros repos.
- `gh` está en /opt/homebrew/bin con sesión de la cuenta aloeta-cmd; Node.js v26 instalado.
- Nada de secretos en el repo. No esquivar bloqueos de permisos: detenerse y avisar.
- El usuario habla español.

## Coordinación
La sesión "Principal" (en ~/Documents) coordina. Al terminar cada lección, mandar a "Principal" un resumen corto en español con los enlaces para verla.
