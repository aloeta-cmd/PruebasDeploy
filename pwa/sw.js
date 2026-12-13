// Lección 14: SERVICE WORKER. Es un script que el navegador instala aparte de
// la página y que se pone "en medio" de cada petición: decide si responde con
// la red o con la caché. Esta es una PLANTILLA: Vite rellena los __HUECOS__ al
// compilar (ver vite.config.js) y la publica como /PruebasDeploy/sw.js.

// Nombre de la caché = versión de "git describe" + momento del build.
// Cada build tiene su propia caché, y al activarse se borran las anteriores.
const CACHE = '__CACHE__'
const PREFIJO = 'pruebasdeploy-'

// Archivos que se guardan al instalar, para que la web abra sin conexión.
const PRECACHE = __PRECACHE__

// 1) INSTALAR: descargar y guardar los archivos en la caché nueva.
//    No se activa sola: espera a que la página diga "actualizar" (ver más abajo).
self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)))
})

// 2) ACTIVAR: borrar las cachés VIEJAS (las de builds anteriores).
//    Así se limpia sola una caché antigua: todo lo que empiece por el prefijo
//    y no sea la caché actual se elimina.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(
        nombres
          .filter((nombre) => nombre.startsWith(PREFIJO) && nombre !== CACHE)
          .map((nombre) => caches.delete(nombre)),
      ))
      .then(() => self.clients.claim()),
  )
})

// La página manda este mensaje cuando pulsas "Actualizar" en el aviso.
self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'ACTIVAR_YA') self.skipWaiting()
})

// 3) RESPONDER a cada petición.
self.addEventListener('fetch', (evento) => {
  const peticion = evento.request
  const url = new URL(peticion.url)
  if (peticion.method !== 'GET' || url.origin !== self.location.origin) return

  // HTML y JSON (version.json, estado.json) cambian en cada despliegue:
  // RED PRIMERO, y la caché solo si no hay conexión.
  const esHtml = peticion.mode === 'navigate' || peticion.destination === 'document'
  if (esHtml || url.pathname.endsWith('.json')) {
    evento.respondWith(redPrimero(peticion, esHtml))
    return
  }

  // Lo demás (JS/CSS con hash en el nombre, iconos) no cambia nunca con el
  // mismo nombre: CACHÉ PRIMERO, y la red solo si no está guardado.
  evento.respondWith(
    caches.match(peticion).then((guardado) => guardado || fetch(peticion).then((respuesta) => {
      if (respuesta.ok) {
        const copia = respuesta.clone()
        caches.open(CACHE).then((cache) => cache.put(peticion, copia))
      }
      return respuesta
    })),
  )
})

async function redPrimero(peticion, esHtml) {
  const cache = await caches.open(CACHE)
  try {
    const respuesta = await fetch(peticion)
    if (respuesta.ok) cache.put(esHtml ? './' : peticion, respuesta.clone())
    return respuesta
  } catch {
    // Sin conexión: la copia guardada (para el HTML, la portada del curso).
    return (await cache.match(esHtml ? './' : peticion)) || Response.error()
  }
}
