'use strict';

const CATEGORIAS = {
  imagenes: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.ico', '.avif'],
  documentos: ['.pdf', '.doc', '.docx', '.txt', '.md', '.xls', '.xlsx', '.ppt', '.pptx', '.odt', '.csv', '.rtf'],
  videos: ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.wmv'],
  audio: ['.mp3', '.wav', '.ogg', '.flac', '.m4a', '.aac'],
};

function extensionDe(nombre) {
  const indice = nombre.lastIndexOf('.');
  if (indice <= 0) {
    return '';
  }
  return nombre.slice(indice).toLowerCase();
}

function clasificar(nombre) {
  const extension = extensionDe(nombre);
  for (const [categoria, extensiones] of Object.entries(CATEGORIAS)) {
    if (extensiones.includes(extension)) {
      return categoria;
    }
  }
  return 'otros';
}

function carpetaPorFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
}

function resolverNombreDisponible(nombre, existentes) {
  const ocupados = new Set(existentes);
  if (!ocupados.has(nombre)) {
    return nombre;
  }
  const extension = extensionDe(nombre);
  const base = extension ? nombre.slice(0, nombre.length - extension.length) : nombre;
  let contador = 1;
  let candidato = `${base}-${contador}${extension}`;
  while (ocupados.has(candidato)) {
    contador += 1;
    candidato = `${base}-${contador}${extension}`;
  }
  return candidato;
}

module.exports = {
  CATEGORIAS,
  extensionDe,
  clasificar,
  carpetaPorFecha,
  resolverNombreDisponible,
};
