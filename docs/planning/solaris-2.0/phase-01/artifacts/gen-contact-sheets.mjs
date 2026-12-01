// Phase 01 artifact generator (read-only inputs): icon contact sheets.
// Reads tools/icons/src/{outline,solid,duotone}/*.svg, writes HTML sheets.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..', '..', '..', '..', '..');
const srcDir = path.join(root, 'tools', 'icons', 'src');
const outDir = path.join(__dirname, 'contact-sheets');
fs.mkdirSync(outDir, { recursive: true });

const read = (variant) => {
  const dir = path.join(srcDir, variant);
  const map = new Map();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.svg')) continue;
    map.set(
      f.replace(/\.svg$/, ''),
      fs.readFileSync(path.join(dir, f), 'utf8'),
    );
  }
  return map;
};

const outline = read('outline');
const solid = read('solid');
const duotone = read('duotone');
const names = [...outline.keys()].sort();

const css = `<style>body{font-family:system-ui,sans-serif;background:#fff;color:#111}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:6px;text-align:center;font-size:12px}.dark{background:#0A0A0A;color:#eee}.dark td,.dark th{border-color:#333}h1{font-size:20px}code{font-size:11px}</style>`;
const size = (svg, n) =>
  svg.replace('<svg ', `<svg width="${n}" height="${n}" `);
const cell = (svg, n = 24) =>
  svg ? size(svg, n) : '<span style="color:#999">—</span>';

// Sheet 1: full catalog (outline + availability flags)
let rows = names
  .map(
    (n) =>
      `<tr><td><code>${n}</code></td><td>${cell(outline.get(n))}</td>` +
      `<td>${solid.has(n) ? '✓' : '—'}</td><td>${duotone.has(n) ? '✓' : '—'}</td></tr>`,
  )
  .join('\n');
fs.writeFileSync(
  path.join(outDir, 'icons-catalog-outline.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Phase 01 — Icon catalog (outline, rev 64017dd2)</title>${css}</head><body><h1>Icon catalog — outline (${names.length} icons, rev 64017dd2)</h1><p>Solid available: ${names.filter((n) => solid.has(n)).length} · Duotone available: ${names.filter((n) => duotone.has(n)).length} · Outline-only: ${names.filter((n) => !solid.has(n) && !duotone.has(n)).length}</p><table><tr><th>name</th><th>outline 24px</th><th>solid?</th><th>duotone?</th></tr>${rows}</table></body></html>`,
);

// Sheet 2: pilot comparison (variants x sizes)
const pilots = [
  'book-user',
  'archives',
  'chart-spline',
  'eye',
  'folder',
  'mail',
  'check',
  'loader',
];
const sizes = [16, 24, 32, 48];
let prows = pilots
  .map((n) => {
    const tds = sizes
      .map(
        (s) =>
          `<td>${cell(outline.get(n), s)}<br><code>o</code></td>` +
          `<td>${cell(solid.get(n), s)}<br><code>s</code></td>` +
          `<td>${cell(duotone.get(n), s)}<br><code>d</code></td>`,
      )
      .join('');
    return `<tr><td><code>${n}</code></td>${tds}</tr>`;
  })
  .join('\n');
const header = sizes.map((s) => `<th colspan="3">${s}px (o/s/d)</th>`).join('');
fs.writeFileSync(
  path.join(outDir, 'icons-pilots-variants.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Phase 01 — Pilot icon variants (rev 64017dd2)</title>${css}</head><body><h1>Pilot icons — outline/solid/duotone × 16/24/32/48 (rev 64017dd2)</h1><table><tr><th>icon</th>${header}</tr>${prows}</table></body></html>`,
);

console.log(
  `outline=${outline.size} solid=${solid.size} duotone=${duotone.size} -> ${outDir}`,
);
