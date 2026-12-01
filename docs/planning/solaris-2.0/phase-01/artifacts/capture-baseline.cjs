// Phase 01 visual baseline capture (read-only).
// Serves from dist/ via serve-e2e.mjs on :4200. Sampling, not cartesian product.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const OUT =
  process.argv[2] || 'docs/planning/solaris-2.0/phase-01/artifacts/captures';
const BASE = process.env['BASE_URL'] || 'http://localhost:4200';
const REV = '64017dd2';

const ROUTES = [
  ['home', '/'],
  ['button', '/actions/button'],
  ['input', '/forms/input'],
  ['form-field', '/forms/form-field'],
  ['select', '/forms/select'],
  ['segmented-control', '/navigation/segmented-control'],
  ['card', '/data-display/card'],
  ['dialog', '/overlay/dialog'],
  ['table', '/data-display/table'],
  ['calendar-shell', '/scheduling/shell'],
  ['chart-shell', '/data-display/chart-shell'],
  ['rich-text-editor', '/forms/rich-text-editor'],
  ['tabs', '/navigation/tabs'],
];

const MATRIX = [
  {
    theme: 'light',
    scheme: 'light',
    viewport: { width: 1440, height: 900 },
    suffix: 'desktop-light',
  },
  {
    theme: 'dark',
    scheme: 'dark',
    viewport: { width: 1440, height: 900 },
    suffix: 'desktop-dark',
  },
  {
    theme: 'light',
    scheme: 'light',
    viewport: { width: 390, height: 844 },
    suffix: 'mobile-light',
    mobile: ['button', 'input', 'card', 'table'],
  },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const index = [];
  for (const m of MATRIX) {
    const ctx = await browser.newContext({
      colorScheme: m.scheme,
      viewport: m.viewport,
      deviceScaleFactor: 1,
    });
    for (const [name, route] of ROUTES) {
      if (m.mobile && !m.mobile.includes(name)) continue;
      const page = await ctx.newPage();
      const url = BASE + route;
      let status = 'ok';
      try {
        const resp = await page.goto(url, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        if (!resp || resp.status() >= 400)
          status = 'http-' + (resp ? resp.status() : 'noresp');
        await page.waitForTimeout(800);
      } catch (e) {
        status = 'nav-error:' + String(e).slice(0, 120);
      }
      const file = `${name}.${m.suffix}.${REV}.png`;
      try {
        await page.screenshot({ path: path.join(OUT, file), fullPage: true });
      } catch (e) {
        status = 'shot-error:' + String(e).slice(0, 120);
      }
      index.push({
        component: name,
        route,
        viewport: `${m.viewport.width}x${m.viewport.height}`,
        theme: m.theme,
        file,
        status,
        revision: REV,
      });
      console.log(`${status}\t${file}`);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(
    path.join(OUT, 'index.json'),
    JSON.stringify(index, null, 2),
  );
  console.log(`DONE ${index.length} captures -> ${OUT}`);
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
