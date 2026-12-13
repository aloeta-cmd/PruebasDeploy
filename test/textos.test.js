// Lección 10: pruebas con el test runner que ya trae Node (no hay que instalar nada).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { textoOrigen, textoClics } from '../src/textos.js'

test('textoOrigen traduce los eventos conocidos', () => {
  assert.equal(textoOrigen('schedule'), 'el cron diario ⏰')
  assert.equal(textoOrigen('push'), 'un push')
})

test('textoOrigen devuelve el evento tal cual si no lo conoce', () => {
  assert.equal(textoOrigen('release'), 'release')
  assert.equal(textoOrigen(undefined), 'desconocido')
})

test('textoClics usa singular y plural', () => {
  assert.equal(textoClics(0), 'Clics: 0')
  assert.equal(textoClics(1), 'Clic: 1')
  assert.equal(textoClics(5), 'Clics: 5')
})
