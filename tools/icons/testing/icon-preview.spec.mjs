import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { compileCollection, compileConcept } from '../icon-compiler.mjs';
import { artworkIdentity } from '../icon-identity.mjs';
import {
  buildPreviewHtml,
  buildPreviewModel,
  escapeHtml,
  previewIconConcept,
  serializeArtworkSvg,
  serializeNode,
} from '../icon-preview.mjs';
import { checkIconConcept } from '../icons-check.mjs';

const TOOLS_DIR = path.join(process.cwd(), 'tools', 'icons');
const REAL_COLLECTION = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);

const OUTLINE_ROOT =
  'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

/**
 * @param {unknown} [overrides]
 * @returns {any}
 */
function validMetadata(overrides) {
  return {
    categories: ['test'],
    description: {
      'en-US': 'Test icon',
      'pt-BR': 'Icone de teste',
      'es-419': 'Icono de prueba',
    },
    keywords: { 'en-US': ['test'], 'pt-BR': ['teste'], 'es-419': ['prueba'] },
    provenance: 'preview-fixture',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['test'],
    },
    ...(overrides ?? {}),
  };
}

/**
 * @returns {string}
 */
function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'icons-preview-'));
}

/**
 * @param {string} script
 * @param {string[]} args
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function runCli(script, args) {
  const result = spawnSync(
    process.execPath,
    [path.join(TOOLS_DIR, script), ...args],
    {
      encoding: 'utf-8',
    },
  );
  return {
    status: result.status,
    stdout: String(result.stdout ?? ''),
    stderr: String(result.stderr ?? ''),
  };
}

describe('interactive preview', () => {
  it('escapes metadata and emits no executable content from sources', () => {
    expect(escapeHtml('<script>alert(1)</script>&"')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;&amp;&quot;',
    );
    const evil = validMetadata({
      description: {
        'en-US': '<script>alert("x")</script>',
        'pt-BR': 'a & b',
        'es-419': 'c "d"',
      },
      keywords: {
        'en-US': ['<img src=x onerror=y>'],
        'pt-BR': ['t'],
        'es-419': ['t'],
      },
    });
    const outline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OUTLINE_ROOT}><circle cx="12" cy="12" r="8"/></svg>`;
    const root = makeTempDir();
    try {
      const collection = path.join(root, 'collection');
      fs.mkdirSync(path.join(collection, 'evil'), { recursive: true });
      fs.writeFileSync(
        path.join(collection, 'evil', 'outline.svg'),
        outline,
        'utf-8',
      );
      fs.writeFileSync(
        path.join(collection, 'evil', 'icon.json'),
        `${JSON.stringify(evil, null, 2)}\n`,
        'utf-8',
      );
      const model = buildPreviewModel(collection, 'evil');
      const html = buildPreviewHtml(model);
      expect(html).toContain('&lt;script&gt;');
      expect(html.match(/<script/g)?.length).toBe(1);
      expect(html).not.toContain('<img src=x');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('round-trips compiled art without changing its identity', () => {
    const { concepts } = compileCollection(REAL_COLLECTION);
    for (const name of ['heart', 'search', 'settings']) {
      const model = buildPreviewModel(REAL_COLLECTION, name);
      for (const variant of /** @type {const} */ ([
        'outline',
        'solid',
        'duotone',
      ])) {
        const info = model.variants[variant];
        if (info.status !== 'dedicated' || info.svg === null) continue;
        // Preview-only hooks are not art: strip them before recompiling,
        // then require the exact recorded identity.
        const artOnly = info.svg.replace(/\sdata-sx="(?:fill|dim)"/g, '');
        const original = concepts.find((concept) => concept.name === name);
        expect(original).toBeDefined();
        const recompiled = compileConcept(
          name,
          validMetadata(),
          {
            outline:
              variant === 'outline'
                ? artOnly
                : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OUTLINE_ROOT}><circle cx="12" cy="12" r="8"/></svg>`,
            ...(variant === 'solid' || variant === 'duotone'
              ? { [variant]: artOnly }
              : {}),
          },
          {
            conceptNames: new Set([name]),
            aliasOwners: new Map(),
          },
        );
        const before = artworkIdentity(
          /** @type {any} */ (original?.artworks[variant]),
        );
        const after = artworkIdentity(
          /** @type {any} */ (recompiled.artworks[variant]),
        );
        expect(after).toBe(before);
      }
    }
  });

  it('differentiates dedicated and absent without fallbacks or synthesis', () => {
    const bookmark = buildPreviewModel(REAL_COLLECTION, 'bookmark');
    expect(bookmark.variants['outline']?.status).toBe('dedicated');
    expect(bookmark.variants['solid']?.status).toBe('absent');
    const html = buildPreviewHtml(bookmark);
    expect(html).not.toMatch(/synthetic/i);
    expect(html).not.toMatch(/fallback/i);
    expect(html).not.toMatch(/runtime substitute/i);
    const check = buildPreviewModel(REAL_COLLECTION, 'check');
    expect(check.variants['solid']?.status).toBe('absent');
    expect(check.variants['duotone']?.status).toBe('absent');
  });

  it('tags only authored secondary layers and disables the rest', () => {
    const search = buildPreviewModel(REAL_COLLECTION, 'search');
    expect(search.variants['duotone']?.svg).toContain('data-sx="fill"');
    const settings = buildPreviewModel(REAL_COLLECTION, 'settings');
    expect(settings.variants['duotone']?.svg).toContain('data-sx="dim"');
    const legacy = buildPreviewModel(REAL_COLLECTION, 'analytics');
    expect(legacy.variants['outline']?.svg).not.toContain('data-sx=');
    const html = buildPreviewHtml(legacy);
    expect(html).toContain('disabled');
    expect(html).toContain('legacy-unconfirmed');
  });

  it('shows fingerprints from the visualized art with copyable review commands', () => {
    const model = buildPreviewModel(REAL_COLLECTION, 'heart');
    expect(model.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    const html = buildPreviewHtml(model);
    expect(html).toContain('Concept fingerprint');
    expect(html).toContain(model.fingerprint);
    expect(html).toContain(
      `pnpm icons:review ${model.name} --approve --variant`,
    );
    expect(model.review?.state).toBe('reviewed');
  });

  it('generates deterministically to temp dirs by default', () => {
    const first = previewIconConcept(REAL_COLLECTION, 'heart', {});
    const second = previewIconConcept(REAL_COLLECTION, 'heart', {});
    try {
      expect(first.path).not.toBe(second.path);
      expect(first.path).toContain('solaris-preview-heart-');
      expect(fs.readFileSync(first.path, 'utf-8')).toBe(
        fs.readFileSync(second.path, 'utf-8'),
      );
    } finally {
      fs.rmSync(path.dirname(first.path), { recursive: true, force: true });
      fs.rmSync(path.dirname(second.path), { recursive: true, force: true });
    }
  });

  it('protects explicit outputs against accidental overwrites', () => {
    const root = makeTempDir();
    try {
      const out = path.join(root, 'heart.html');
      const first = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        out,
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(first.status).toBe(0);
      const bytes = fs.readFileSync(out, 'utf-8');
      const second = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        out,
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(second.status).toBe(2);
      expect(second.stderr).toContain('refusing to overwrite');
      expect(fs.readFileSync(out, 'utf-8')).toBe(bytes);
      const forced = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        out,
        '--force',
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(forced.status).toBe(0);
      const missing = runCli('icons-preview.mjs', ['ghost']);
      expect(missing.status).toBe(2);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('never mutates the collection, registry, or artifacts', () => {
    /** @type {Map<string, string>} */
    const before = new Map();
    for (const name of ['heart', 'analytics']) {
      for (const file of ['icon.json', 'outline.svg']) {
        const full = path.join(REAL_COLLECTION, name, file);
        if (fs.existsSync(full)) {
          before.set(`${name}/${file}`, fs.readFileSync(full, 'utf-8'));
        }
      }
    }
    const root = makeTempDir();
    try {
      for (const name of ['heart', 'analytics']) {
        previewIconConcept(REAL_COLLECTION, name, {
          output: path.join(root, `${name}.html`),
        });
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
    for (const [relative, content] of before) {
      expect(
        fs.readFileSync(path.join(REAL_COLLECTION, relative), 'utf-8'),
      ).toBe(content);
    }
  });

  it('reports review state from the same art without touching exit codes', () => {
    const reviewed = buildPreviewModel(REAL_COLLECTION, 'home');
    expect(reviewed.review?.state).toBe('reviewed');
    const legacy = buildPreviewModel(REAL_COLLECTION, 'analytics');
    expect(legacy.review?.state).toBe('legacy');
    const strict = checkIconConcept(REAL_COLLECTION, 'home', { strict: true });
    expect(strict.findings.length).toBeGreaterThan(0);
    const html = buildPreviewHtml(reviewed);
    expect(html).toContain('reviewed');
  });

  it('refuses to serialize anything outside the compiler allow-list', () => {
    expect(() =>
      serializeNode(
        /** @type {any} */ ({
          tag: 'script',
          attrs: {},
          children: [],
        }),
      ),
    ).toThrow(/disallowed tag/);
    expect(() =>
      serializeNode(
        /** @type {any} */ ({
          tag: 'path',
          attrs: { d: 'M0 0h1', onclick: 'evil()' },
          children: [],
        }),
      ),
    ).toThrow(/disallowed attribute/);
    expect(
      serializeArtworkSvg(
        'candidate',
        'outline',
        /** @type {any} */ ({
          viewBox: '0 0 24 24',
          rootPresentation: {},
          nodes: [],
          semanticsProvenance: 'legacy-unconfirmed',
        }),
      ),
    ).toMatch(/^<svg xmlns=/);
  });

  it('refuses to serialize unknown semantics vocabulary', () => {
    for (const treatment of [
      '"><svg onload=x>',
      '&lt;',
      'fill"onmouseover="y',
    ]) {
      expect(() =>
        serializeNode(
          /** @type {any} */ ({
            tag: 'path',
            attrs: { d: 'M0 0h1' },
            children: [],
            semantics: { role: 'secondary', treatment },
          }),
        ),
      ).toThrow(/unknown secondary treatment/);
    }
    expect(() =>
      serializeNode(
        /** @type {any} */ ({
          tag: 'path',
          attrs: { d: 'M0 0h1' },
          children: [],
          semantics: { role: 'tertiary', treatment: 'fill' },
        }),
      ),
    ).toThrow();
  });

  it('rejects unsafe output paths and inapplicable flags', () => {
    const root = makeTempDir();
    try {
      const inside = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        path.join(REAL_COLLECTION, 'heart.preview.html'),
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(inside.status).toBe(2);
      expect(inside.stderr).toContain('protected directory');
      expect(
        fs.existsSync(path.join(REAL_COLLECTION, 'heart.preview.html')),
      ).toBe(false);

      const noSuffix = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        path.join(root, 'heart.txt'),
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(noSuffix.status).toBe(2);

      const link = path.join(root, 'linked.html');
      fs.symlinkSync(
        root,
        link,
        process.platform === 'win32' ? 'junction' : 'dir',
      );
      const throughLink = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        link,
        '--force',
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(throughLink.status).toBe(2);
      expect(throughLink.stderr).toContain('symbolic links');

      const empty = runCli('icons-preview.mjs', [
        'heart',
        '--output',
        '',
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(empty.status).toBe(2);

      for (const [script, args] of /** @type {Array<[string, string[]]>} */ ([
        ['icons-check.mjs', ['--force']],
        ['icons-new.mjs', ['--output', 'x.html']],
        ['icons-inspect.mjs', ['--strict']],
        ['icons-review.mjs', ['--json', '--force']],
      ])) {
        const extra = runCli(script, [...args, '--collection', root]);
        expect(extra.status).toBe(2);
        expect(extra.stderr).toContain('not applicable');
      }

      const broken = runCli('icons-preview.mjs', ['ghost']);
      expect(broken.status).toBe(2);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses uncompilable concepts without writing anything', () => {
    const root = makeTempDir();
    try {
      const collection = path.join(root, 'collection');
      fs.mkdirSync(path.join(collection, 'broken'), { recursive: true });
      fs.writeFileSync(
        path.join(collection, 'broken', 'icon.json'),
        '{invalid',
        'utf-8',
      );
      const broken = runCli('icons-preview.mjs', [
        'broken',
        '--output',
        path.join(root, 'broken.html'),
        '--collection',
        collection,
      ]);
      expect(broken.status).toBe(1);
      expect(broken.stderr).toContain('cannot preview');
      expect(fs.existsSync(path.join(root, 'broken.html'))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('keeps secondary customization across theme switches and flags experiments', async () => {
    // @ts-expect-error - jsdom ships without types; test-only DOM driver
    const { JSDOM } = await import('jsdom');
    const model = buildPreviewModel(REAL_COLLECTION, 'heart');
    const html = buildPreviewHtml(model);
    const dom = new JSDOM(html, { runScripts: 'dangerously' });
    const { document } = dom.window;
    /** @param {string} value */
    const theme = (value) =>
      document.querySelector(`input[name="theme"][value="${value}"]`);
    const art = () => document.querySelector('.art');
    const badge = () => document.getElementById('customBadge');
    expect(badge()?.hidden).toBe(true);

    const custom = /** @type {any} */ (
      document.getElementById('customSecondary')
    );
    custom.checked = true;
    custom.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(document.body.classList.contains('custom-secondary')).toBe(true);
    expect(badge()?.hidden).toBe(false);

    const dark = /** @type {any} */ (theme('dark'));
    dark.checked = true;
    dark.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(document.body.classList.contains('custom-secondary')).toBe(true);
    expect(art()?.style.getPropertyValue('--sx')).not.toBe('');
    expect(badge()?.hidden).toBe(false);

    const restore = /** @type {any} */ (document.getElementById('restore'));
    restore.click();
    expect(document.body.classList.contains('custom-secondary')).toBe(false);
    expect(art()?.style.getPropertyValue('--sx')).toBe('');
    expect(badge()?.hidden).toBe(true);
    dom.window.close();
  });

  it('preserves independent primary customization across theme switches', async () => {
    // @ts-expect-error - jsdom ships without types; test-only DOM driver
    const { JSDOM } = await import('jsdom');
    const model = buildPreviewModel(REAL_COLLECTION, 'heart');
    const dom = new JSDOM(buildPreviewHtml(model), {
      runScripts: 'dangerously',
    });
    const { document } = dom.window;
    const primary = /** @type {any} */ (document.getElementById('primary'));
    primary.value = '#ff0000';
    primary.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const art = () => document.querySelector('.art');
    expect(art()?.style.getPropertyValue('--art')).toBe('#ff0000');
    const dark = /** @type {any} */ (
      document.querySelector('input[name="theme"][value="dark"]')
    );
    dark.checked = true;
    dark.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(art()?.style.getPropertyValue('--art')).toBe('#ff0000');
    dom.window.close();
  });

  it('isolates identifiers between repeated instances', () => {
    const model = buildPreviewModel(REAL_COLLECTION, 'analytics');
    const html = buildPreviewHtml(model);
    /** @type {string[]} */
    const ids = [];
    for (const match of html.matchAll(/ id="([^"]+)"/g)) {
      ids.push(match[1] ?? '');
    }
    const targets = new Set();
    for (const match of html.matchAll(/url\(#([^)]+)\)/g)) {
      targets.add(match[1] ?? '');
    }
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const target of targets) {
      expect(ids).toContain(target);
    }
    const blocks = html.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
    expect(blocks.length).toBeGreaterThan(1);
    /** @type {Set<string>} */
    const seen = new Set();
    for (const block of blocks) {
      /** @type {string[]} */
      const local = [];
      for (const match of block.matchAll(/ id="([^"]+)"/g)) {
        local.push(match[1] ?? '');
      }
      if (local.length === 0) continue;
      for (const identity of local) {
        expect(seen.has(identity)).toBe(false);
      }
      for (const identity of local) seen.add(identity);
    }
  });

  it('refuses outputs through symlinked ancestors', () => {
    const root = makeTempDir();
    try {
      const linkDir = path.join(root, 'link');
      fs.symlinkSync(
        REAL_COLLECTION,
        linkDir,
        process.platform === 'win32' ? 'junction' : 'dir',
      );
      const throughLink = runCli('icons-preview.mjs', [
        'analytics',
        '--output',
        path.join(linkDir, 'x.preview.html'),
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(throughLink.status).toBe(2);
      expect(fs.existsSync(path.join(REAL_COLLECTION, 'x.preview.html'))).toBe(
        false,
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses outputs that resolve inside protected directories', () => {
    const root = makeTempDir();
    try {
      const linkDir = path.join(root, 'link');
      fs.symlinkSync(
        REAL_COLLECTION,
        linkDir,
        process.platform === 'win32' ? 'junction' : 'dir',
      );
      const throughLink = runCli('icons-preview.mjs', [
        'analytics',
        '--output',
        path.join(linkDir, 'x.preview.html'),
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(throughLink.status).toBe(2);
      expect(throughLink.stderr).toContain('protected directory');
      expect(fs.existsSync(path.join(linkDir, 'x.preview.html'))).toBe(false);

      const direct = runCli('icons-preview.mjs', [
        'analytics',
        '--output',
        path.join(REAL_COLLECTION, 'x.preview.html'),
        '--collection',
        REAL_COLLECTION,
      ]);
      expect(direct.status).toBe(2);
      expect(fs.existsSync(path.join(REAL_COLLECTION, 'x.preview.html'))).toBe(
        false,
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('renders offline with every required control and size', () => {
    const model = buildPreviewModel(REAL_COLLECTION, 'heart');
    const html = buildPreviewHtml(model);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(
      /https?:\/\//,
    );
    for (const size of [12, 16, 20, 24, 32, 48, 64]) {
      expect(html).toContain(`>${size}px<`);
    }
    for (const token of [
      'data-theme',
      'fieldset',
      'prefers-reduced-motion',
      'inset:calc(100%/12)',
      'experimental',
      'id="grid"',
      'id="primary"',
      'id="secondary"',
      'id="secondaryOpacity"',
      'id="restore"',
      'aria-label',
      'en-US',
      'pt-BR',
      'es-419',
      'viewBox',
      'Concept fingerprint',
    ]) {
      expect(html).toContain(token);
    }
    expect(serializeNode).toBeDefined();
  });
});
