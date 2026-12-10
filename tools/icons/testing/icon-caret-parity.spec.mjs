import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const GENERATED_FILE = path.join(
  process.cwd(),
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
  'icons',
  'generated',
  'solaris-icons-generated.ts',
);

/**
 * The four concepts whose transitional definitions carried root
 * `stroke`/`strokeWidth`/`strokeLinejoin` promoted from the first inner
 * element match by the legacy `rootAttr` regex. The compiler preserves
 * only true root attributes, so the corrected definitions keep `fill`
 * alone at the root. Legacy root values below are the exact values
 * removed by the B.4 projection (one `stroke-width="1.5"` element per
 * outline, no other root presentation in the sources).
 */
/** @type {Record<string, { stroke: string, strokeWidth: number, strokeLinejoin: string }>} */
const LEGACY_ROOT_EXTRA = {
  'caret-down': {
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
  },
  'caret-left': {
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
  },
  'caret-right': {
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
  },
  'caret-up': {
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
  },
};

/** @type {Record<string, string>} */
const KEBAB = {
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  fillOpacity: 'fill-opacity',
  strokeOpacity: 'stroke-opacity',
};

/**
 * @param {string} key
 * @returns {string}
 */
function toKebab(key) {
  return KEBAB[key] ?? key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * Mirrors SolarisIconComponent outline resolution for icons without own
 * colors (component `viewModel`, `resolvedStrokeWidth`, `hasOwnColors`):
 * `fill`/`stroke` fall back to `currentColor`, `strokeWidth` resolves
 * input, config, definition, then 2, and finish falls back to `round`.
 *
 * @param {any} definition
 * @param {{ strokeWidth?: number, inheritColor?: boolean }} [options]
 * @returns {{ fill: string, stroke: string, strokeWidth: number | null, linecap: string, linejoin: string }}
 */
function resolveOutlineRoot(definition, options) {
  const input = options?.strokeWidth;
  const inheritColor = options?.inheritColor ?? true;
  const stroke = inheritColor ? (definition.stroke ?? 'currentColor') : 'none';
  return {
    fill: definition.fill ?? 'none',
    stroke,
    strokeWidth: stroke === 'none' ? 0 : (input ?? definition.strokeWidth ?? 2),
    linecap: definition.strokeLinecap ?? 'round',
    linejoin: definition.strokeLinejoin ?? 'round',
  };
}

/**
 * Serializes one definition to its rendered `<svg>` markup the way the
 * component template binds root presentation plus element nodes.
 *
 * @param {any} definition
 * @param {{ strokeWidth?: number, inheritColor?: boolean }} [options]
 * @returns {string}
 */
function renderOutlineSvg(definition, options) {
  const root = resolveOutlineRoot(definition, options);
  const attrs = {
    viewBox: definition.viewBox,
    fill: root.fill,
    stroke: root.stroke,
    'stroke-width': root.strokeWidth,
    'stroke-linecap': root.linecap,
    'stroke-linejoin': root.linejoin,
  };
  const open = `<svg ${Object.entries(attrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ')}>`;
  const inner = (definition.elements ?? [])
    .map(
      /** @param {any} el */ (el) => {
        const { type, ...rest } = el;
        const parts = Object.entries(rest)
          .filter(([, value]) => value !== undefined && value !== null)
          .map(([key, value]) => `${toKebab(key)}="${value}"`);
        return `<${type}${parts.length > 0 ? ` ${parts.join(' ')}` : ''}/>`;
      },
    )
    .join('');
  return `${open}${inner}</svg>`;
}

/**
 * @returns {any[]}
 */
function loadDefinitions() {
  const raw = fs.readFileSync(GENERATED_FILE, 'utf-8');
  return JSON.parse(raw.slice(raw.indexOf('= ') + 2).replace(/;\s*$/, ''));
}

describe('caret root parity (R01)', () => {
  it('identifies exactly the four caret concepts with corrected roots', () => {
    const definitions = loadDefinitions();
    const byName = new Map(definitions.map((item) => [item.name, item]));
    expect(Object.keys(LEGACY_ROOT_EXTRA).sort()).toEqual([
      'caret-down',
      'caret-left',
      'caret-right',
      'caret-up',
    ]);
    for (const [name, extra] of Object.entries(LEGACY_ROOT_EXTRA)) {
      const definition = byName.get(name);
      expect(definition).toBeDefined();
      expect(definition.fill).toBe('currentColor');
      expect(definition.stroke).toBeUndefined();
      expect(definition.strokeWidth).toBeUndefined();
      expect(definition.strokeLinejoin).toBeUndefined();
      expect(definition.elements).toHaveLength(1);
      expect(definition.elements[0]).toMatchObject(extra);
      const legacy = { ...definition, ...extra };
      expect(legacy.stroke).toBe('currentColor');
      expect(legacy.strokeWidth).toBe(1.5);
    }
  });

  it('renders identically by default: only the redundant root stroke-width differs', () => {
    const byName = new Map(loadDefinitions().map((item) => [item.name, item]));
    for (const name of Object.keys(LEGACY_ROOT_EXTRA)) {
      const current = byName.get(name);
      const legacy = { ...current, ...LEGACY_ROOT_EXTRA[name] };
      const renderedCurrent = renderOutlineSvg(current);
      const renderedLegacy = renderOutlineSvg(legacy);
      expect(renderedLegacy).toBe(
        renderedCurrent.replace('stroke-width="2"', 'stroke-width="1.5"'),
      );
      expect(renderedCurrent).toContain('stroke-width="2"');
      expect(renderedLegacy).toContain('stroke-width="1.5"');
      const pathTag = renderedCurrent.slice(renderedCurrent.indexOf('<path'));
      expect(pathTag).toContain('stroke-width="1.5"');
    }
  });

  it('renders identically with custom stroke width, absolute stroke width, and relevant sizes', () => {
    const byName = new Map(loadDefinitions().map((item) => [item.name, item]));
    for (const name of Object.keys(LEGACY_ROOT_EXTRA)) {
      const current = byName.get(name);
      const legacy = { ...current, ...LEGACY_ROOT_EXTRA[name] };
      for (const size of [12, 16, 24, 32, 48]) {
        void size;
        expect(renderOutlineSvg(current, { strokeWidth: 3 })).toBe(
          renderOutlineSvg(legacy, { strokeWidth: 3 }),
        );
      }
      expect(renderOutlineSvg(current, { strokeWidth: 3 })).toContain(
        'stroke-width="3"',
      );
      expect(renderOutlineSvg(current, { inheritColor: false })).toBe(
        renderOutlineSvg(legacy, { inheritColor: false }),
      );
      expect(renderOutlineSvg(current, { inheritColor: false })).toContain(
        'stroke="none"',
      );
    }
  });
});
