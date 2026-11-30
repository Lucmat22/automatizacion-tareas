#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { clasificar, carpetaPorFecha, resolverNombreDisponible } = require('../src/organizador-lib');

function valorArg(nombre, defecto) {
  const indice = process.argv.indexOf(nombre);
  if (indice === -1 || indice + 1 >= process.argv.length) {
    return defecto;
  }
  return process.argv[indice + 1];
}

function tieneArg(nombre) {
  return process.argv.includes(nombre);
}

function nombresEn(carpeta) {
  if (!fs.existsSync(carpeta)) {
    return [];
  }
  return fs.readdirSync(carpeta);
}

function main() {
  const carpeta = path.resolve(valorArg('--carpeta', '.'));
  const porFecha = tieneArg('--por-fecha');
  const dryRun = tieneArg('--dry-run');

  if (!fs.existsSync(carpeta) || !fs.statSync(carpeta).isDirectory()) {
    console.error(`No existe la carpeta: ${carpeta}`);
    process.exitCode = 1;
    return;
  }

  const entradas = fs.readdirSync(carpeta, { withFileTypes: true });
  const archivos = entradas.filter((entrada) => entrada.isFile());
  if (archivos.length === 0) {
    console.log('No hay archivos sueltos para organizar.');
    return;
  }

  const reservados = new Map();
  let movimientos = 0;
  for (const entrada of archivos) {
    const rutaOrigen = path.join(carpeta, entrada.name);
    const subcarpeta = porFecha ? carpetaPorFecha(fs.statSync(rutaOrigen).mtime) : clasificar(entrada.name);
    const carpetaDestino = path.join(carpeta, subcarpeta);
    if (!reservados.has(subcarpeta)) {
      reservados.set(subcarpeta, new Set(nombresEn(carpetaDestino)));
    }
    const ocupados = reservados.get(subcarpeta);
    const nombreFinal = resolverNombreDisponible(entrada.name, [...ocupados]);
    ocupados.add(nombreFinal);
    const destinoRelativo = path.join(subcarpeta, nombreFinal);
    if (dryRun) {
      console.log(`[simulacion] ${entrada.name} -> ${destinoRelativo}`);
    } else {
      fs.mkdirSync(carpetaDestino, { recursive: true });
      fs.renameSync(rutaOrigen, path.join(carpetaDestino, nombreFinal));
      console.log(`Movido: ${entrada.name} -> ${destinoRelativo}`);
    }
    movimientos += 1;
  }
  console.log(dryRun ? `Simulacion terminada: ${movimientos} archivos se moverian.` : `Organizacion terminada: ${movimientos} archivos movidos.`);
}

if (require.main === module) {
  main();
}
