// Prepara en publica/ la web con venta: solo los archivos de GK LAB, con la marca que activa el portal de pago. Lo ejecuta wrangler
import { pathToFileURL } from 'node:url';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const D = process.argv[2] ? pathToFileURL(process.argv[2] + '/') : new URL('./publica/', import.meta.url), R = new URL('./', import.meta.url);
rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
for (const f of ['app.css', 'app.js', 'datos.js', 'idioma.js', 'liga.js', 'pago.js', 'tema.js', 'web.js', 'rffm.json', 'manifest.webmanifest', 'cal', 'escudos', 'propios', 'sesiones', 'iconos', 'idiomas']) cpSync(new URL(f, R), new URL(f, D), { recursive: true });
const h = readFileSync(new URL('index.html', R), 'utf8'), m = '<meta charset="utf-8">'; if (!h.includes(m)) throw new Error('index.html sin su meta charset');
writeFileSync(new URL('index.html', D), h.replace(m, m + '\n<meta name="gk-pago" content="si">'));
