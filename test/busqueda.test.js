import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizar, coincide, ordenEstable, resumenProgreso } from '../src/busqueda.js'

test('normalizar quita tildes y mayúsculas', () => {
  assert.equal(normalizar('  Lección ÚNICA '), 'leccion unica')
  assert.equal(normalizar(undefined), '')
})

test('coincide exige todas las palabras, en cualquier orden y sin tildes', () => {
  assert.ok(coincide('Rollback: volver a una versión anterior', 'version rollback'))
  assert.ok(coincide('Cualquier texto', ''))
  assert.ok(!coincide('Rollback', 'rollback cron'))
})

test('ordenEstable es una permutación y siempre igual para la misma semilla', () => {
  const a = ordenEstable(4, 'pregunta 1')
  assert.deepEqual([...a].sort(), [0, 1, 2, 3])
  assert.deepEqual(ordenEstable(4, 'pregunta 1'), a)
})

test('ordenEstable no deja siempre la primera opción en primer lugar', () => {
  const primeros = new Set(Array.from({ length: 20 }, (_, i) => ordenEstable(3, `p${i}`)[0]))
  assert.ok(primeros.size > 1)
})

test('resumenProgreso cuenta solo las lecciones completadas', () => {
  assert.deepEqual(resumenProgreso({ 1: true, 2: false, 3: true }, ['1', '2', '3', '4']), { hechas: 2, total: 4, porcentaje: 50 })
  assert.deepEqual(resumenProgreso(null, []), { hechas: 0, total: 0, porcentaje: 0 })
})
