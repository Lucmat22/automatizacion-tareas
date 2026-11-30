'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { extensionDe, clasificar, carpetaPorFecha, resolverNombreDisponible } = require('../src/organizador-lib');

test('clasifica imagenes por extension', () => {
  assert.equal(clasificar('foto.jpg'), 'imagenes');
  assert.equal(clasificar('captura.PNG'), 'imagenes');
  assert.equal(clasificar('logo.svg'), 'imagenes');
});

test('clasifica documentos, videos y audio', () => {
  assert.equal(clasificar('factura.pdf'), 'documentos');
  assert.equal(clasificar('notas.txt'), 'documentos');
  assert.equal(clasificar('partida.mp4'), 'videos');
  assert.equal(clasificar('clip.mkv'), 'videos');
  assert.equal(clasificar('nota-de-voz.ogg'), 'audio');
  assert.equal(clasificar('cancion.mp3'), 'audio');
});

test('lo desconocido y lo que no tiene extension va a otros', () => {
  assert.equal(clasificar('archivo.zip'), 'otros');
  assert.equal(clasificar('sinextension'), 'otros');
  assert.equal(clasificar('.gitignore'), 'otros');
});

test('extensionDe devuelve la extension en minusculas', () => {
  assert.equal(extensionDe('Foto.JPG'), '.jpg');
  assert.equal(extensionDe('sin-extension'), '');
});

test('la carpeta por fecha usa el formato AAAA-MM', () => {
  assert.equal(carpetaPorFecha(new Date(2026, 10, 30)), '2026-11');
  assert.equal(carpetaPorFecha(new Date(2026, 0, 5)), '2026-01');
});

test('sin choque el nombre queda igual', () => {
  assert.equal(resolverNombreDisponible('foto.jpg', ['otro.jpg']), 'foto.jpg');
  assert.equal(resolverNombreDisponible('foto.jpg', []), 'foto.jpg');
});

test('con choque agrega un sufijo numerico sin tocar la extension', () => {
  assert.equal(resolverNombreDisponible('foto.jpg', ['foto.jpg']), 'foto-1.jpg');
  assert.equal(resolverNombreDisponible('foto.jpg', ['foto.jpg', 'foto-1.jpg']), 'foto-2.jpg');
  assert.equal(resolverNombreDisponible('leeme', ['leeme', 'leeme-1']), 'leeme-2');
});
