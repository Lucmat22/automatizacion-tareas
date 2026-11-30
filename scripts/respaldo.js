#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { nombreRespaldo, copiarCarpeta, aplicarRotacion, listarRespaldos } = require('../src/respaldo-lib');

function valorArg(nombre, defecto) {
  const indice = process.argv.indexOf(nombre);
  if (indice === -1 || indice + 1 >= process.argv.length) {
    return defecto;
  }
  return process.argv[indice + 1];
}

function main() {
  const origen = path.resolve(valorArg('--origen', process.env.RESPALDO_ORIGEN || 'datos'));
  const carpetaDestino = path.resolve(valorArg('--destino', process.env.RESPALDO_DESTINO || 'respaldos'));
  const conservar = Number.parseInt(valorArg('--conservar', process.env.RESPALDO_CONSERVAR || '5'), 10);

  if (!fs.existsSync(origen) || !fs.statSync(origen).isDirectory()) {
    console.error(`No existe la carpeta de origen: ${origen}`);
    process.exitCode = 1;
    return;
  }
  if (!Number.isInteger(conservar) || conservar < 1) {
    console.error('La opcion --conservar debe ser un entero mayor o igual a 1');
    process.exitCode = 1;
    return;
  }

  fs.mkdirSync(carpetaDestino, { recursive: true });
  let nombre = nombreRespaldo(new Date());
  let destino = path.join(carpetaDestino, nombre);
  let sufijo = 1;
  while (fs.existsSync(destino)) {
    sufijo += 1;
    nombre = `${nombreRespaldo(new Date())}-${sufijo}`;
    destino = path.join(carpetaDestino, nombre);
  }

  const archivos = copiarCarpeta(origen, destino);
  console.log(`Respaldo creado: ${destino}`);
  console.log(`Archivos copiados: ${archivos}`);

  const borrados = aplicarRotacion(carpetaDestino, conservar);
  for (const nombreBorrado of borrados) {
    console.log(`Rotacion: respaldo eliminado por antiguedad: ${nombreBorrado}`);
  }
  console.log(`Respaldos conservados: ${listarRespaldos(carpetaDestino).join(', ')}`);
}

if (require.main === module) {
  main();
}
