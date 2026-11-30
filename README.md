# Automatización de tareas

Colección de scripts de automatización en Node.js puro, sin dependencias externas: solo módulos nativos (`node:fs`, `node:path`, `node:http`, `node:https`). Son tres herramientas independientes que nacen de mi operación real con Lucmatek y Tegnamax: trabajo que se acumula en carpetas, respaldos que hacía a mano y sitios de mis negocios que necesito saber que están arriba sin estar entrando a cada rato a revisarlos.

Cada script se ejecuta con `node`, acepta argumentos por línea de comandos y trae valores por defecto sensatos, así que funciona igual en una corrida manual que dejado corriendo o programado.

## El problema que resuelve cada script

### Respaldos de trabajo (`scripts/respaldo.js`)

Mis carpetas de trabajo guardan documentos, diseños y archivos de los que no puedo darme el lujo de perder la única copia. Antes el respaldo era copiar la carpeta a mano cuando me acordaba, y terminaba con copias viejas mezcladas y sin saber cuál era la buena. Este script hace la copia completa a una carpeta destino con el nombre fechado, registra cuántos archivos copió y aplica rotación: conserva solo los últimos N respaldos y borra los más viejos, para que el respaldo sea rutina y no ocupe disco sin control.

### Vigilar que los sitios estén arriba (`scripts/monitor-sitios.js`)

Los sitios de mis negocios son parte de la operación: si una página se cae y nadie se entera, se pierde el día entero. Este monitor lee una lista de URLs desde un archivo de configuración, hace una petición HTTP/HTTPS a cada una con timeout, mide el tiempo de respuesta y deja el resultado en un log con fecha, estado (OK o caído) y código de respuesta. Cuando un sitio no responde, avisa por consola en el momento. Puede correr una sola pasada o quedarse revisando en un intervalo.

### Carpetas que se llenan (`scripts/organizador.js`)

Las carpetas de descargas y de trabajo se llenan de archivos sueltos mezclados: fotos, PDFs, videos, audios y de todo. Ordenarlos a mano es tiempo perdido y es fácil sobrescribir un archivo con otro del mismo nombre. Este organizador mueve cada archivo a una subcarpeta según su tipo (o según su fecha, en modo `--por-fecha`), nunca sobrescribe: si el nombre ya existe en el destino, agrega un sufijo numérico. Y con `--dry-run` muestra primero qué haría, sin tocar nada.

## Requisitos

Node.js 18 o superior. No hay nada que instalar: no uso dependencias externas.

## 1. Respaldo con rotación

```bash
node scripts/respaldo.js --origen ./datos --destino ./respaldos --conservar 5
```

También con el atajo de npm:

```bash
npm run respaldo -- --origen ./datos --destino ./respaldos --conservar 5
```

Opciones:

- `--origen <carpeta>`: carpeta a respaldar. Por defecto `datos` (o la variable `RESPALDO_ORIGEN`).
- `--destino <carpeta>`: dónde se guardan los respaldos. Por defecto `respaldos` (o `RESPALDO_DESTINO`).
- `--conservar <N>`: cuántos respaldos recientes se conservan. Por defecto `5` (o `RESPALDO_CONSERVAR`).

Cada corrida crea una carpeta con nombre fechado, por ejemplo `respaldo-2026-11-30-153005`, copia dentro todo el contenido del origen (incluidas las subcarpetas) y al terminar aplica la rotación: si hay más de N carpetas de respaldo, borra las más viejas y lo registra en la salida.

## 2. Monitor de sitios web

La lista de sitios vive en un archivo JSON como el de ejemplo, `config/sitios.ejemplo.json`:

```json
{
  "intervaloSegundos": 60,
  "timeoutMs": 5000,
  "sitios": [
    { "nombre": "Example", "url": "https://example.com" },
    { "nombre": "Node.js", "url": "https://nodejs.org" }
  ]
}
```

Una sola pasada (útil para revisar rápido o para llamarlo desde otra tarea):

```bash
node scripts/monitor-sitios.js --config config/sitios.ejemplo.json --una-vez
```

Modo continuo, revisando en el intervalo de la configuración:

```bash
node scripts/monitor-sitios.js --config config/sitios.ejemplo.json
```

Opciones:

- `--config <ruta>`: archivo de configuración. Por defecto `config/sitios.ejemplo.json`.
- `--una-vez`: hace una sola pasada y termina. Sin esta opción corre en modo continuo.
- `--intervalo <segundos>`: intervalo entre pasadas en modo continuo. Por defecto, el de la configuración (60).
- `--timeout <ms>`: tiempo máximo de espera por sitio. Por defecto, el de la configuración (5000).
- `--log <ruta>`: archivo donde se agrega el registro de cada revisión. Por defecto `monitor.log`.

Cada revisión deja una línea en consola y en el log, por ejemplo:

```
2026-11-30T20:14:57.473Z | Example | https://example.com | OK | codigo=200 | 876 ms
2026-11-30T20:14:57.477Z | Puerto cerrado local | http://127.0.0.1:59999/ | CAIDO | codigo=sin-codigo | 2 ms | error=connect ECONNREFUSED 127.0.0.1:59999
```

Se considera en pie cualquier respuesta con código 2xx o 3xx. Si un sitio está caído, además del registro sale un aviso por consola: `AVISO: el sitio ... no responde`.

## 3. Organizador de archivos

Primero en simulación, para ver el plan sin mover nada:

```bash
node scripts/organizador.js --carpeta ./descargas --dry-run
```

Y luego en serio:

```bash
node scripts/organizador.js --carpeta ./descargas
```

Por fecha en vez de por tipo (subcarpetas `AAAA-MM` según la fecha de modificación de cada archivo):

```bash
node scripts/organizador.js --carpeta ./descargas --por-fecha
```

Opciones:

- `--carpeta <ruta>`: carpeta a organizar. Por defecto, la carpeta actual.
- `--por-fecha`: organiza en subcarpetas `AAAA-MM` en lugar de por tipo.
- `--dry-run`: solo muestra qué movería; no crea carpetas ni mueve archivos.

Categorías por tipo: `imagenes` (jpg, png, gif, webp, svg, bmp, ico, avif), `documentos` (pdf, doc, docx, txt, md, xls, xlsx, ppt, pptx, odt, csv, rtf), `videos` (mp4, mkv, avi, mov, webm, wmv), `audio` (mp3, wav, ogg, flac, m4a, aac) y `otros` para todo lo demás. Solo se mueven los archivos sueltos de la carpeta indicada; las subcarpetas que ya existen no se tocan. Si en el destino ya hay un archivo con el mismo nombre, el que llega se guarda con sufijo (`factura-1.pdf`, `factura-2.pdf`, ...) y el que ya estaba queda intacto.

## Tests

La lógica pura de cada script vive separada en `src/` y está cubierta con el runner nativo de Node (`node:test`), sin frameworks:

```bash
npm test
```

20 tests: formato del nombre fechado y cálculo de rotación del respaldo (qué se borra al exceder el límite, qué se ignora, límites inválidos), clasificación por extensión del organizador, carpetas por fecha y resolución de nombres sin choque, y clasificación de códigos, validación de configuración y formato de línea de log del monitor.

## Verificación que hice en local

Probé los tres scripts en carpetas temporales antes de darlos por listos:

1. Respaldo: tres corridas seguidas con `--conservar 2`; la tercera borró la más vieja (`Rotacion: respaldo eliminado por antiguedad: ...`) y quedaron solo las dos recientes, con las subcarpetas copiadas completas.
2. Monitor: una pasada con `--una-vez` contra un sitio que responde (OK, código 200, con su tiempo en ms) y contra un puerto cerrado (CAIDO, con el aviso por consola); ambas líneas quedaron en el log. En modo continuo con intervalo de 1 segundo hizo tres pasadas en poco más de tres segundos.
3. Organizador: el `--dry-run` mostró el plan sin mover nada; la corrida real dejó cada archivo en su subcarpeta, y un `factura.pdf` que chocaba con uno existente se guardó como `factura-1.pdf` sin tocar el original. El modo `--por-fecha` separó los archivos en `2026-09` y `2026-11` según su fecha.

## Estructura

```
scripts/respaldo.js        CLI del respaldo con rotacion
scripts/monitor-sitios.js  CLI del monitor de sitios web
scripts/organizador.js     CLI del organizador de archivos
src/respaldo-lib.js        Nombre fechado, copia recursiva y rotacion
src/monitor-lib.js         Peticiones con timeout, clasificacion y formato de log
src/organizador-lib.js     Clasificacion por extension, fecha y nombres sin choque
config/sitios.ejemplo.json Lista de ejemplo para el monitor
test/                      Tests de la logica de los tres scripts
```

## Alcance real

- Funciona: copia recursiva completa con rotación por cantidad, monitoreo HTTP/HTTPS con timeout y log en archivo, organización por tipo o por fecha sin sobrescribir, y modo simulación.
- El respaldo no es incremental: cada corrida copia todo el origen. Para carpetas muy grandes sería el siguiente paso.
- El monitor no sigue un historial con gráficas ni manda correos: registra en el log y avisa por consola, que es lo que necesito cuando corre en una terminal o como tarea programada que reviso después.
- El organizador trabaja solo sobre los archivos sueltos de la carpeta indicada, no baja a subcarpetas.

## Licencia

MIT
