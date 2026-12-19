#!/usr/bin/env node
// build.mjs — genera las paginas de los ensayos, el sitemap y el feed.
//
// Uso:  node _tools/build.mjs
//
// Lee  ensayos/index.json  +  ensayos/<slug>.md
// Crea ensayos/<slug>/index.html (una pagina real por ensayo), sitemap.xml y feed.xml.
// Borra las carpetas de ensayos que ya no estan en el manifiesto.
// No necesita instalar nada: usa el marked.min.js que vive junto a este archivo.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SITIO = 'https://roca.ventures';
const MARCA = 'GENERADO por _tools/build.mjs';
const PAGINAS = ['/', '/ensayos.html', '/acerca.html', '/inversiones.html'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const { marked } = createRequire(import.meta.url)('./marked.min.js');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const esFechaCompleta = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f || '');
// 2026-07-11 -> 11 jul 2026; cualquier otro formato (p. ej. solo el año) se muestra tal cual
const fechaLegible = (f) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f || '');
  return m ? `${+m[3]} ${MES[+m[2] - 1]} ${m[1]}` : (f || '');
};

function fallar(msg) {
  console.error('✗ ' + msg);
  process.exit(1);
}

// ---------- 1) manifiesto ----------
let ensayos;
try {
  ensayos = JSON.parse(readFileSync(join(RAIZ, 'ensayos/index.json'), 'utf8'));
} catch (e) {
  fallar('ensayos/index.json no se pudo leer o no es JSON valido: ' + e.message);
}
if (!Array.isArray(ensayos)) fallar('ensayos/index.json debe ser una lista.');

const vistos = new Set();
for (const e of ensayos) {
  if (!e.slug || !/^[a-z0-9-]+$/.test(e.slug)) fallar(`slug invalido: "${e.slug}" (solo minusculas, numeros y guiones).`);
  if (vistos.has(e.slug)) fallar(`slug repetido: "${e.slug}".`);
  vistos.add(e.slug);
  if (!e.titulo) fallar(`al ensayo "${e.slug}" le falta "titulo".`);
  if (!existsSync(join(RAIZ, 'ensayos', e.slug + '.md'))) fallar(`falta el archivo ensayos/${e.slug}.md.`);
}

// ---------- 2) una pagina por ensayo ----------
const plantilla = readFileSync(join(AQUI, 'plantilla-ensayo.html'), 'utf8');

for (const e of ensayos) {
  const md = readFileSync(join(RAIZ, 'ensayos', e.slug + '.md'), 'utf8');
  const palabras = md.split(/\s+/).filter(Boolean).length;
  const valores = {
    SLUG: e.slug,
    SLUG_JS: JSON.stringify(e.slug),
    TITULO: esc(e.titulo),
    RESUMEN: esc(e.resumen || e.titulo),
    URL: `${SITIO}/ensayos/${e.slug}/`,
    META: e.fecha ? 'Ensayo · ' + esc(fechaLegible(e.fecha)) : 'Ensayo',
    MINUTOS: String(Math.max(1, Math.round(palabras / 200))),
    CUERPO: marked.parse(md).trim(),
  };
  const html = plantilla.replace(/%%([A-Z_]+)%%/g, (todo, k) => (k in valores ? valores[k] : todo));
  const dir = join(RAIZ, 'ensayos', e.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  console.log('  ensayo  /ensayos/' + e.slug + '/');
}

// ---------- 3) limpiar ensayos retirados ----------
// Solo se borra una carpeta si su index.html lleva la marca de este script.
for (const d of readdirSync(join(RAIZ, 'ensayos'), { withFileTypes: true })) {
  if (!d.isDirectory() || d.name.startsWith('_') || vistos.has(d.name)) continue;
  const f = join(RAIZ, 'ensayos', d.name, 'index.html');
  if (existsSync(f) && readFileSync(f, 'utf8').includes(MARCA)) {
    rmSync(join(RAIZ, 'ensayos', d.name), { recursive: true });
    console.log('  retirado /ensayos/' + d.name + '/');
  }
}

// ---------- 4) sitemap.xml ----------
const urls = [
  ...PAGINAS.map((p) => `  <url><loc>${SITIO}${p}</loc></url>`),
  ...ensayos.map((e) => `  <url><loc>${SITIO}/ensayos/${e.slug}/</loc>${esFechaCompleta(e.fecha) ? `<lastmod>${e.fecha}</lastmod>` : ''}</url>`),
];
writeFileSync(join(RAIZ, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

// ---------- 5) feed.xml (RSS) ----------
const items = ensayos.map((e) => {
  const url = `${SITIO}/ensayos/${e.slug}/`;
  const fecha = esFechaCompleta(e.fecha) ? `\n      <pubDate>${new Date(e.fecha + 'T12:00:00Z').toUTCString()}</pubDate>` : '';
  return `    <item>\n      <title>${esc(e.titulo)}</title>\n      <link>${url}</link>\n      <guid>${url}</guid>${fecha}\n      <description>${esc(e.resumen || '')}</description>\n    </item>`;
});
writeFileSync(join(RAIZ, 'feed.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>roca ventures — Ensayos</title>\n    <link>${SITIO}/ensayos.html</link>\n    <description>Notas sobre la constancia, el tiempo y lo que se construye gota a gota.</description>\n    <language>es</language>\n${items.join('\n')}\n  </channel>\n</rss>\n`);

console.log(`✓ ${ensayos.length} ensayo(s), sitemap.xml y feed.xml generados.`);
