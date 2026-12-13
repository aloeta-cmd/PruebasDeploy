import { defineConfig } from 'vite'

export default defineConfig({
  // La web vive en https://aloeta-cmd.github.io/PruebasDeploy/
  // así que todas las rutas deben empezar por /PruebasDeploy/
  base: '/PruebasDeploy/',
  define: {
    // Se "incrusta" en el código en el momento de compilar.
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
})
