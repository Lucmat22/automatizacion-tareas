'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { nombreRespaldo, esNombreRespaldo, seleccionarParaBorrar } = require('../src/respaldo-lib');

test('el nombre del respaldo lleva la fecha y la hora', () => {
  const fecha = new Date(2026, 10, 30, 15, 30, 5);
  assert.equal(nombreRespaldo(fecha), 'respaldo-2026-11-30-153005');
});

test('esNombreRespaldo reconoce solo nombres de respaldo', () => {
  assert.equal(esNombreRespaldo('respaldo-2026-11-30-153005'), true);
  assert.equal(esNombreRespaldo('respaldo-2026-11-30-153005-2'), true);
  assert.equal(esNombreRespaldo('documentos'), false);
  assert.equal(esNombreRespaldo('respaldo-final'), false);
});

test('la rotacion no borra nada si no se supera el limite', () => {
  const nombres = ['respaldo-2026-11-28-100000', 'respaldo-2026-11-29-100000'];
  assert.deepEqual(seleccionarParaBorrar(nombres, 5), []);
  assert.deepEqual(seleccionarParaBorrar(nombres, 2), []);
});

test('la rotacion borra los respaldos mas viejos al exceder el limite', () => {
  const nombres = [
    'respaldo-2026-11-30-100000',
    'respaldo-2026-11-28-100000',
    'respaldo-2026-11-29-100000',
  ];
  assert.deepEqual(seleccionarParaBorrar(nombres, 2), ['respaldo-2026-11-28-100000']);
  assert.deepEqual(seleccionarParaBorrar(nombres, 1), [
    'respaldo-2026-11-28-100000',
    'respaldo-2026-11-29-100000',
  ]);
});

test('la rotacion ignora carpetas que no son respaldos', () => {
  const nombres = ['respaldo-2026-11-28-100000', 'respaldo-2026-11-29-100000', 'otra-carpeta'];
  assert.deepEqual(seleccionarParaBorrar(nombres, 1), ['respaldo-2026-11-28-100000']);
});

test('la rotacion con conservar cero borra todos los respaldos', () => {
  const nombres = ['respaldo-2026-11-28-100000', 'respaldo-2026-11-29-100000'];
  assert.deepEqual(seleccionarParaBorrar(nombres, 0), nombres);
});

test('la rotacion rechaza un limite invalido', () => {
  assert.throws(() => seleccionarParaBorrar([], -1));
  assert.throws(() => seleccionarParaBorrar([], 1.5));
});
