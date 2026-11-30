#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { cargarConfig, verificarSitio, formatoLinea } = require('../src/monitor-lib');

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

async function ejecutarPasada(config, rutaLog, timeoutMs) {
  const resultados = [];
  for (const sitio of config.sitios) {
    const resultado = await verificarSitio(sitio, timeoutMs);
    const linea = formatoLinea(resultado);
    console.log(linea);
    if (resultado.estado !== 'OK') {
      console.error(`AVISO: el sitio ${resultado.nombre} no responde (${resultado.url})`);
    }
    fs.appendFileSync(rutaLog, `${linea}\n`);
    resultados.push(resultado);
  }
  return resultados;
}

async function main() {
  const rutaConfig = path.resolve(valorArg('--config', path.join(__dirname, '..', 'config', 'sitios.ejemplo.json')));
  const rutaLog = path.resolve(valorArg('--log', 'monitor.log'));
  const unaVez = tieneArg('--una-vez');

  let config;
  try {
    config = cargarConfig(rutaConfig);
  } catch (error) {
    console.error(`No se pudo leer la configuracion: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const timeoutMs = Number.parseInt(valorArg('--timeout', String(config.timeoutMs)), 10) || config.timeoutMs;
  const intervaloSegundos = Number.parseInt(valorArg('--intervalo', String(config.intervaloSegundos)), 10) || config.intervaloSegundos;

  await ejecutarPasada(config, rutaLog, timeoutMs);
  if (unaVez) {
    return;
  }
  console.log(`Modo continuo: revisando cada ${intervaloSegundos} segundos. Ctrl+C para salir.`);
  setInterval(() => {
    ejecutarPasada(config, rutaLog, timeoutMs);
  }, intervaloSegundos * 1000);
}

if (require.main === module) {
  main();
}
