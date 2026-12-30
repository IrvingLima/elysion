import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const texto = (f) => readFileSync(new URL(f, raiz), 'utf8');

test('el modo sin conexión guarda todo lo que el juego usa', () => {
  const lista = [...texto('sw.js').match(/ARCHIVOS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const f of lista) assert.ok(existsSync(new URL(f, raiz)), `no existe ${f}`);
  const usados = [
    ...['js', 'datos'].flatMap((d) => readdirSync(new URL(d, raiz)).map((f) => `${d}/${f}`)),
    ...['estilo.css', 'js/ui.js', 'index.html', 'manifest.webmanifest'].flatMap((f) => texto(f).match(/recursos\/[\w-]+\.\w+/g) ?? []),
  ];
  for (const f of usados) assert.ok(lista.includes(f), `falta en sw.js: ${f}`);
});

test('cada icono usado existe', () => {
  const hay = new Set([...texto('index.html').matchAll(/id="i-([\w-]+)"/g)].map((m) => m[1]));
  const { enemigos } = JSON.parse(texto('datos/laberinto.json'));
  const usa = ['golpe', 'tecnica', 'guardia', 'relevo', 'hablar', 'huir', 'acecho', 'embestida', 'furia', 'vida', 'obolos', 'kleos', 'toro-paja', ...enemigos.filter((e) => e.tipo === 'comun').map((e) => e.id)];
  for (const i of usa) assert.ok(hay.has(i), i);
});
