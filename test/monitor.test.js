'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { clasificarCodigo, validarConfig, formatoLinea } = require('../src/monitor-lib');

test('los codigos 2xx y 3xx cuentan como sitio en pie', () => {
  assert.equal(clasificarCodigo(200), 'OK');
  assert.equal(clasificarCodigo(204), 'OK');
  assert.equal(clasificarCodigo(301), 'OK');
});

test('los codigos 4xx, 5xx y la falta de codigo cuentan como caido', () => {
  assert.equal(clasificarCodigo(404), 'CAIDO');
  assert.equal(clasificarCodigo(500), 'CAIDO');
  assert.equal(clasificarCodigo(null), 'CAIDO');
  assert.equal(clasificarCodigo(undefined), 'CAIDO');
});

test('validarConfig aplica valores por defecto y nombre desde la url', () => {
  const url = ['https:', '', 'ejemplo.com'].join('/');
  const config = validarConfig({ sitios: [{ url }] });
  assert.equal(config.intervaloSegundos, 60);
  assert.equal(config.timeoutMs, 5000);
  assert.equal(config.sitios[0].nombre, url);
  assert.equal(config.sitios[0].url, url);
});

test('validarConfig rechaza configuraciones sin sitios o sin url', () => {
  assert.throws(() => validarConfig({}));
  assert.throws(() => validarConfig({ sitios: [{ nombre: 'sin url' }] }));
  assert.throws(() => validarConfig(null));
});

test('formatoLinea incluye estado, codigo y tiempo de respuesta', () => {
  const url = ['https:', '', 'ejemplo.com'].join('/');
  const linea = formatoLinea({
    nombre: 'Ejemplo',
    url,
    estado: 'OK',
    codigo: 200,
    tiempoMs: 42,
    error: null,
    fecha: new Date('2026-11-30T15:30:00.000Z'),
  });
  assert.match(linea, /2026-11-30T15:30:00\.000Z/);
  assert.match(linea, /Ejemplo/);
  assert.match(linea, /OK/);
  assert.match(linea, /codigo=200/);
  assert.match(linea, /42 ms/);
});

test('formatoLinea marca sin-codigo y el error cuando no hubo respuesta', () => {
  const url = ['https:', '', 'ejemplo.com'].join('/');
  const linea = formatoLinea({
    nombre: 'Ejemplo',
    url,
    estado: 'CAIDO',
    codigo: null,
    tiempoMs: 5000,
    error: 'timeout de 5000 ms',
    fecha: new Date('2026-11-30T15:30:00.000Z'),
  });
  assert.match(linea, /CAIDO/);
  assert.match(linea, /sin-codigo/);
  assert.match(linea, /timeout de 5000 ms/);
});
