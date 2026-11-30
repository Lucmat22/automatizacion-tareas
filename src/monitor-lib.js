'use strict';

const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');

function clasificarCodigo(codigo) {
  if (typeof codigo !== 'number') {
    return 'CAIDO';
  }
  return codigo >= 200 && codigo < 400 ? 'OK' : 'CAIDO';
}

function validarConfig(datos) {
  if (!datos || typeof datos !== 'object' || !Array.isArray(datos.sitios)) {
    throw new Error('la configuracion debe incluir una lista de sitios');
  }
  const sitios = datos.sitios.map((sitio) => {
    if (!sitio || typeof sitio.url !== 'string' || sitio.url.trim() === '') {
      throw new Error('cada sitio debe tener una url valida');
    }
    return { nombre: sitio.nombre || sitio.url, url: sitio.url };
  });
  return {
    sitios,
    intervaloSegundos: datos.intervaloSegundos || 60,
    timeoutMs: datos.timeoutMs || 5000,
  };
}

function cargarConfig(ruta) {
  const contenido = fs.readFileSync(ruta, 'utf8');
  return validarConfig(JSON.parse(contenido));
}

function formatoLinea(resultado) {
  const fecha = resultado.fecha.toISOString();
  const codigo = resultado.codigo === null || resultado.codigo === undefined ? 'sin-codigo' : String(resultado.codigo);
  const detalle = resultado.error ? ` | error=${resultado.error}` : '';
  return `${fecha} | ${resultado.nombre} | ${resultado.url} | ${resultado.estado} | codigo=${codigo} | ${resultado.tiempoMs} ms${detalle}`;
}

function verificarSitio(sitio, timeoutMs) {
  return new Promise((resolve) => {
    const inicio = Date.now();
    let destino;
    try {
      destino = new URL(sitio.url);
    } catch (error) {
      resolve({
        nombre: sitio.nombre,
        url: sitio.url,
        estado: 'CAIDO',
        codigo: null,
        tiempoMs: Date.now() - inicio,
        error: error.message,
        fecha: new Date(),
      });
      return;
    }
    const modulo = destino.protocol === 'https:' ? https : http;
    const peticion = modulo.get(destino, (respuesta) => {
      respuesta.resume();
      respuesta.on('end', () => {
        resolve({
          nombre: sitio.nombre,
          url: sitio.url,
          estado: clasificarCodigo(respuesta.statusCode),
          codigo: respuesta.statusCode,
          tiempoMs: Date.now() - inicio,
          error: null,
          fecha: new Date(),
        });
      });
    });
    peticion.setTimeout(timeoutMs, () => {
      peticion.destroy(new Error(`timeout de ${timeoutMs} ms`));
    });
    peticion.on('error', (error) => {
      resolve({
        nombre: sitio.nombre,
        url: sitio.url,
        estado: 'CAIDO',
        codigo: null,
        tiempoMs: Date.now() - inicio,
        error: error.message,
        fecha: new Date(),
      });
    });
  });
}

module.exports = {
  clasificarCodigo,
  validarConfig,
  cargarConfig,
  formatoLinea,
  verificarSitio,
};
