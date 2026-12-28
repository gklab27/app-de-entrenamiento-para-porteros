// Prepara en publica/ la web con venta: solo los archivos de GK LAB, con la marca que activa el portal de pago y la lista para usarla sin conexión. Lo ejecuta wrangler
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const D = process.argv[2] ? pathToFileURL(process.argv[2] + '/') : new URL('./publica/', import.meta.url), R = new URL('./', import.meta.url);
rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
// APP es lo que hace falta para abrirla sin conexión; RESTO se guarda según se va viendo
const APP = ['app.css', 'app.js', 'datos.js', 'idioma.js', 'liga.js', 'nube.js', 'pago.js', 'pizarra.js', 'regiones.js', 'tema.js', 'web.js', 'manifest.webmanifest', 'fuentes', 'iconos', 'idiomas', 'sesiones'], RESTO = ['rffm.json', 'ligas', 'compartir.jpg', 'cal', 'escudos', 'propios', 'pantallas'];
for (const f of [...APP, ...RESTO]) cpSync(new URL(f, R), new URL(f, D), { recursive: true });
const h = readFileSync(new URL('index.html', R), 'utf8'), m = '<meta charset="utf-8">'; if (!h.includes(m)) throw new Error('index.html sin su meta charset');
writeFileSync(new URL('index.html', D), h.replace(m, m + '\n<meta name="gk-pago" content="si">'));

const sha = f => createHash('sha256').update(readFileSync(new URL(f, D))).digest('hex'), lista = { '/': sha('index.html') };
for (const f of APP) for (const x of /\./.test(f) ? [f] : readdirSync(new URL(f + '/', D)).sort().map(n => f + '/' + n)) lista['/' + x] = sha(x);
const sw = readFileSync(new URL('sw.js', R), 'utf8'), hueco = "const LISTA = {}, VERSION = '';"; if (!sw.includes(hueco)) throw new Error('sw.js sin el hueco de la lista');
writeFileSync(new URL('sw.js', D), sw.replace(hueco, () => `const LISTA = ${JSON.stringify(lista)}, VERSION = '${createHash('sha256').update(JSON.stringify(lista) + sw).digest('hex').slice(0, 12)}';`));
