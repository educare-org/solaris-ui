// Solaris contrast guard — WCAG 2.2 AA over the real token values.
//
// Reads the theme token sources (no dependencies, no computed styles) and
// asserts the essential foreground/background relations per theme. Statuses:
//   PASS         — meets the applicable ratio.
//   FAIL         — required relation below ratio; exits non-zero (gate).
//   WARN         — measured but non-gating by design (transitional tokens
//                  such as border-default, which gains contrast on hover
//                  and focus instead of carrying it at rest).
//   PREEXISTING  — known gap in a preserved family; visible, documented,
//                  never silently recalibrated by a neutral rebuild.
//   NA           — not a color pair (scrims, opacity-driven disabled,
//                  ring-identified thumbs). Listed, never asserted.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { workspaceRoot } from './shared.mjs';

const TOKEN_DIR = path.join(workspaceRoot, 'packages/angular/src/styles/token');

function readTokenFile(relativeFile) {
  return readFileSync(path.join(TOKEN_DIR, relativeFile), 'utf8');
}

function parseDeclarations(source) {
  const declarations = new Map();
  const pattern = /--([\w-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    declarations.set(`--${match[1]}`, match[2].trim());
  }
  return declarations;
}

function splitMixin(source, mixinName) {
  const marker = `@mixin ${mixinName}`;
  const start = source.indexOf(marker);
  if (start < 0) {
    throw new Error(`mixin ${mixinName} not found`);
  }
  let depth = 0;
  let opened = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (character === '{') {
      depth += 1;
      opened = true;
    } else if (character === '}') {
      depth -= 1;
      if (opened && depth === 0) {
        return source.slice(start, index + 1);
      }
    }
  }
  throw new Error(`unbalanced braces in ${mixinName}`);
}

function focusOverrideSection(source, selector) {
  const marker = `[data-theme='${selector}']`;
  const start = source.indexOf(marker);
  if (start < 0) {
    return new Map();
  }
  const rest = source.slice(start);
  const nextBlock = rest.slice(marker.length).search(/\n\s*\[/);
  const section =
    nextBlock < 0 ? rest : rest.slice(0, marker.length + nextBlock);
  return parseDeclarations(section);
}

function parseTokenMap(source, mapName) {
  const marker = `$${mapName}: (`;
  const start = source.indexOf(marker);
  if (start < 0) {
    throw new Error(`map $${mapName} not found`);
  }
  const open = source.indexOf('(', start);
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    const character = source[index];
    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;
      if (depth === 0) {
        const body = source.slice(open + 1, index);
        const declarations = new Map();
        const pattern = /'([\w-]+)'\s*:\s*([^,;]+)[,;]/g;
        let match;
        while ((match = pattern.exec(body)) !== null) {
          declarations.set(`--solaris-${match[1]}`, match[2].trim());
        }
        return declarations;
      }
    }
  }
  throw new Error(`unbalanced map $${mapName}`);
}

const lightTokens = parseDeclarations(readTokenFile('color/_light.scss'));
const darkTokens = parseDeclarations(readTokenFile('color/_dark.scss'));
const highContrastSource = readTokenFile('color/_high-contrast.scss');
const hcTokens = parseDeclarations(
  splitMixin(highContrastSource, 'solaris-high-contrast-tokens'),
);
const hcDarkTokens = parseDeclarations(
  splitMixin(highContrastSource, 'solaris-high-contrast-dark-tokens'),
);
const graphiteSource = readTokenFile('color/_graphite.scss');
const graphiteLightTokens = parseTokenMap(
  graphiteSource,
  'graphite-light-tokens',
);
const graphiteDarkTokens = parseTokenMap(
  graphiteSource,
  'graphite-dark-tokens',
);
const graphiteHighContrastTokens = parseTokenMap(
  graphiteSource,
  'graphite-high-contrast-tokens',
);
const graphiteHighContrastDarkTokens = parseTokenMap(
  graphiteSource,
  'graphite-high-contrast-dark-tokens',
);
const focusSource = readTokenFile('focus/_focus.scss');
const focusBase = parseDeclarations(
  focusSource.split("[data-theme='dark']")[0],
);

const THEMES = {
  light: new Map([...focusBase, ...lightTokens]),
  dark: new Map([
    ...focusBase,
    ...darkTokens,
    ...focusOverrideSection(focusSource, 'dark'),
  ]),
  'high-contrast': new Map([
    ...focusBase,
    ...hcTokens,
    ...focusOverrideSection(focusSource, 'high-contrast'),
  ]),
  'high-contrast-dark': new Map([...focusBase, ...hcDarkTokens]),
  'graphite-light': new Map([
    ...focusBase,
    ...lightTokens,
    ...graphiteLightTokens,
  ]),
  'graphite-dark': new Map([
    ...focusBase,
    ...darkTokens,
    ...focusOverrideSection(focusSource, 'dark'),
    ...graphiteDarkTokens,
  ]),
  'graphite-high-contrast': new Map([
    ...focusBase,
    ...hcTokens,
    ...focusOverrideSection(focusSource, 'high-contrast'),
    ...graphiteHighContrastTokens,
  ]),
  'graphite-high-contrast-dark': new Map([
    ...focusBase,
    ...hcDarkTokens,
    ...graphiteHighContrastDarkTokens,
  ]),
};

function resolveValue(theme, raw, depth = 0) {
  if (!raw || depth > 8) {
    return null;
  }
  const reference = raw.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  if (!reference) {
    return raw;
  }
  const next = theme.get(reference[1]);
  return next === undefined ? null : resolveValue(theme, next, depth + 1);
}

function parseHex(value) {
  const match = value.match(
    /^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
  );
  if (!match) {
    return null;
  }
  let hex = match[1];
  if (hex.length <= 4) {
    hex = [...hex].map((digit) => digit + digit).join('');
  }
  return {
    red: Number.parseInt(hex.slice(0, 2), 16) / 255,
    green: Number.parseInt(hex.slice(2, 4), 16) / 255,
    blue: Number.parseInt(hex.slice(4, 6), 16) / 255,
    alpha: hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1,
  };
}

function linearize(channel) {
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(color) {
  return (
    0.2126 * linearize(color.red) +
    0.7152 * linearize(color.green) +
    0.0722 * linearize(color.blue)
  );
}

function contrastRatio(foreground, background) {
  const alpha = foreground.alpha ?? 1;
  const effective =
    alpha >= 1
      ? foreground
      : {
          red: foreground.red * alpha + background.red * (1 - alpha),
          green: foreground.green * alpha + background.green * (1 - alpha),
          blue: foreground.blue * alpha + background.blue * (1 - alpha),
        };
  const lighter = Math.max(luminance(effective), luminance(background));
  const darker = Math.min(luminance(effective), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function tokenFor(role) {
  if (role === 'focus-ring') {
    return '--solaris-focus-ring-color';
  }
  if (role.startsWith('neutral-')) {
    return `--solaris-${role}`;
  }
  if (
    role.startsWith('text-') ||
    role.startsWith('border-') ||
    role.startsWith('sunken') ||
    role === 'selected' ||
    ['page', 'default', 'subtle', 'overlay', 'inverse'].includes(role)
  ) {
    return `--solaris-neutral-${role}`;
  }
  return `--solaris-${role}`;
}

// mode: 'require' fails the run; 'warn' and 'preexisting' are reported only;
// 'na' documents a deliberately unasserted relation.
const PAIRS = [
  {
    fg: 'text-heading',
    bg: 'page',
    min: 4.5,
    mode: 'require',
    label: 'heading / canvas',
  },
  {
    fg: 'text-body',
    bg: 'default',
    min: 4.5,
    mode: 'require',
    label: 'body / default surface',
  },
  {
    fg: 'text-body',
    bg: 'overlay',
    min: 4.5,
    mode: 'require',
    label: 'body / overlay',
  },
  {
    fg: 'text-secondary',
    bg: 'page',
    min: 4.5,
    mode: 'require',
    label: 'secondary / canvas',
  },
  {
    fg: 'text-secondary',
    bg: 'default',
    min: 4.5,
    mode: 'require',
    label: 'secondary / default surface',
  },
  {
    fg: 'text-secondary',
    bg: 'overlay',
    min: 4.5,
    mode: 'require',
    label: 'secondary / overlay',
  },
  {
    fg: 'text-tertiary',
    bg: 'default',
    min: 4.5,
    mode: 'require',
    label: 'tertiary / default surface',
  },
  {
    fg: 'neutral-text-inverse',
    bg: 'neutral-inverse',
    min: 4.5,
    mode: 'require',
    label: 'neutral on-solid / neutral solid',
  },
  {
    fg: 'border-strong',
    bg: 'page',
    min: 3,
    mode: 'require',
    label: 'strong border / canvas',
  },
  {
    fg: 'border-strong',
    bg: 'default',
    min: 3,
    mode: 'require',
    label: 'strong border / default surface',
  },
  {
    fg: 'border-strong',
    bg: 'overlay',
    min: 3,
    mode: 'require',
    label: 'strong border / overlay',
  },
  {
    fg: 'border-strong',
    bg: 'subtle',
    min: 3,
    mode: 'require',
    label: 'track boundary / control track',
  },
  {
    fg: 'border-default',
    bg: 'default',
    min: 3,
    mode: 'warn',
    label: 'interactive border rest / default surface',
  },
  {
    fg: 'border-subtle',
    bg: 'default',
    min: 3,
    mode: 'na',
    label: 'structural border / surface (decorative)',
  },
  {
    fg: 'text-secondary',
    bg: 'subtle',
    min: 3,
    mode: 'require',
    label: 'switch off thumb / control track',
  },
  {
    fg: 'focus-ring',
    bg: 'page',
    min: 3,
    mode: 'require',
    label: 'focus indicator / canvas',
  },
  {
    fg: 'focus-ring',
    bg: 'default',
    min: 3,
    mode: 'require',
    label: 'focus indicator / default surface',
  },
  {
    fg: 'focus-ring',
    bg: 'overlay',
    min: 3,
    mode: 'require',
    label: 'focus indicator / overlay',
  },
  {
    fg: 'text-heading',
    bg: 'selected',
    min: 4.5,
    mode: 'require',
    label: 'selected content / selected surface',
  },
  {
    fg: 'text-body',
    bg: 'sunken-hover',
    min: 4.5,
    mode: 'require',
    label: 'content / hover surface',
  },
  {
    fg: 'text-body',
    bg: 'sunken-active',
    min: 4.5,
    mode: 'require',
    label: 'content / pressed surface',
  },
];

const FAMILIES = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'accent',
  'violet',
  'cyan',
  'pink',
];

for (const family of FAMILIES) {
  PAIRS.push({
    fg: `${family}-on-solid`,
    bg: `${family}-solid`,
    min: 4.5,
    mode: 'require',
    label: `${family} on-solid / solid`,
  });
  PAIRS.push({
    fg: `${family}-foreground`,
    bg: `${family}-soft`,
    min: 4.5,
    mode: 'require',
    label: `${family} foreground / soft`,
  });
}

// Documented pre-existing gaps in preserved families: visible, versioned
// here, never silently recalibrated by a neutral rebuild. Graphite drives
// the success, warning and danger families with its own ramps, so those
// families never inherit an Obsidian exception through the base theme name.
const PREEXISTING = new Set([
  'light|cyan-on-solid|cyan-solid',
  'dark|success-foreground|success-soft',
  'dark|violet-on-solid|violet-solid',
  'high-contrast|accent-on-solid|accent-solid',
]);

const GRAPHITE_MODIFIED_FAMILIES = new Set(['success', 'warning', 'danger']);

function modifiedFamily(pair) {
  for (const family of GRAPHITE_MODIFIED_FAMILIES) {
    if (pair.fg.startsWith(`${family}-`) || pair.bg.startsWith(`${family}-`)) {
      return true;
    }
  }
  return false;
}

function baseThemeName(themeName) {
  if (themeName === 'graphite-light') return 'light';
  if (themeName === 'graphite-dark') return 'dark';
  if (themeName === 'graphite-high-contrast') return 'high-contrast';
  if (themeName === 'graphite-high-contrast-dark') return 'high-contrast-dark';
  return themeName;
}

let failures = 0;
let warnings = 0;

for (const themeName of Object.keys(THEMES)) {
  const theme = THEMES[themeName];
  console.log(`\n## ${themeName}`);
  for (const pair of PAIRS) {
    const fgValue = resolveValue(theme, theme.get(tokenFor(pair.fg)));
    const bgValue = resolveValue(theme, theme.get(tokenFor(pair.bg)));
    if (!fgValue || !bgValue) {
      console.log(`  NA          ${pair.label}: unresolved token`);
      continue;
    }
    const fgColor = parseHex(fgValue);
    const bgColor = parseHex(bgValue);
    if (!fgColor || !bgColor) {
      console.log(`  NA          ${pair.label}: non-hex value`);
      continue;
    }
    const ratio = contrastRatio(fgColor, bgColor);
    const key = `${themeName}|${pair.fg}|${pair.bg}`;
    const baseKey = `${baseThemeName(themeName)}|${pair.fg}|${pair.bg}`;
    const inheritsBaseException =
      PREEXISTING.has(baseKey) &&
      !(themeName.startsWith('graphite-') && modifiedFamily(pair));
    const status =
      ratio >= pair.min
        ? 'PASS'
        : PREEXISTING.has(key) || inheritsBaseException
          ? 'PREEXISTING'
          : pair.mode === 'require'
            ? 'FAIL'
            : pair.mode.toUpperCase();
    if (status === 'FAIL') {
      failures += 1;
    }
    if (status === 'WARN') {
      warnings += 1;
    }
    console.log(
      `  ${status.padEnd(11)} ${pair.label}: ${fgValue} / ${bgValue} = ${ratio.toFixed(2)}:1 (min ${pair.min}:1)`,
    );
  }
}

console.log(
  '\nNA          neutral backdrop: scrim over varied content, not a text pair',
);
console.log(
  'NA          disabled states: opacity-driven, not plain color pairs',
);
console.log(
  'NA          slider thumb / track fill: identified by the strong thumb ring (see track boundary PASS above)',
);
console.log(`\n${failures} FAIL, ${warnings} WARN`);

if (failures > 0) {
  console.log('\n  Contrast guard failed — see FAIL lines above');
  process.exitCode = 1;
} else {
  console.log('\n  Contrast guard passed');
}
