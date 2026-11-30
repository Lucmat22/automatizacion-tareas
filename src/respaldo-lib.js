'use strict';

const fs = require('node:fs');
const path = require('node:path');

function rellenar(valor, largo = 2) {
  return String(valor).padStart(largo, '0');
}

function nombreRespaldo(fecha) {
  const anio = fecha.getFullYear();
  const mes = rellenar(fecha.getMonth() + 1);
  const dia = rellenar(fecha.getDate());
  const hora = rellenar(fecha.getHours());
  const minuto = rellenar(fecha.getMinutes());
  const segundo = rellenar(fecha.getSeconds());
  return `respaldo-${anio}-${mes}-${dia}-${hora}${minuto}${segundo}`;
}

function esNombreRespaldo(nombre) {
  return /^respaldo-\d{4}-\d{2}-\d{2}-\d{6}(-\d+)?$/.test(nombre);
}

function seleccionarParaBorrar(nombres, conservar) {
  if (!Number.isInteger(conservar) || conservar < 0) {
    throw new Error('conservar debe ser un entero mayor o igual a cero');
  }
  const ordenados = nombres.filter(esNombreRespaldo).sort();
  if (ordenados.length <= conservar) {
    return [];
  }
  return ordenados.slice(0, ordenados.length - conservar);
}

function listarRespaldos(carpetaDestino) {
  if (!fs.existsSync(carpetaDestino)) {
    return [];
  }
  return fs
    .readdirSync(carpetaDestino, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory() && esNombreRespaldo(entrada.name))
    .map((entrada) => entrada.name)
    .sort();
}

function aplicarRotacion(carpetaDestino, conservar) {
  const borrar = seleccionarParaBorrar(listarRespaldos(carpetaDestino), conservar);
  for (const nombre of borrar) {
    fs.rmSync(path.join(carpetaDestino, nombre), { recursive: true, force: true });
  }
  return borrar;
}

function contarArchivos(carpeta) {
  let total = 0;
  const entradas = fs.readdirSync(carpeta, { withFileTypes: true });
  for (const entrada of entradas) {
    if (entrada.isDirectory()) {
      total += contarArchivos(path.join(carpeta, entrada.name));
    } else if (entrada.isFile()) {
      total += 1;
    }
  }
  return total;
}

function copiarCarpeta(origen, destino) {
  fs.mkdirSync(destino, { recursive: true });
  fs.cpSync(origen, destino, { recursive: true });
  return contarArchivos(destino);
}

module.exports = {
  nombreRespaldo,
  esNombreRespaldo,
  seleccionarParaBorrar,
  listarRespaldos,
  aplicarRotacion,
  contarArchivos,
  copiarCarpeta,
};
