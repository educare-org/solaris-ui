export interface LabExport {
  readonly code: string;
  readonly language: 'css' | 'html';
}

export interface LabExportInput {
  readonly mode:
    | 'profiles'
    | 'easing'
    | 'interactions'
    | 'presence'
    | 'spatial'
    | 'brand';
  readonly spatial?: 'resize' | 'stagger';
  readonly durationMs: number;
  readonly easingCss: string;
}

function spatialProperty(spatial: 'resize' | 'stagger' | undefined): string {
  return spatial === 'resize' ? 'grid-template-columns' : 'transform';
}

function aliasFor(input: LabExportInput): string {
  if (input.mode === 'presence') {
    return 'enter';
  }
  if (input.mode === 'spatial') {
    return 'spatial';
  }
  return 'state';
}

function propertyFor(input: LabExportInput): string {
  if (input.mode === 'spatial') {
    return spatialProperty(input.spatial);
  }
  if (input.mode === 'presence') {
    return 'transform, opacity';
  }
  return 'transform';
}

export function buildProductionReference(input: LabExportInput): LabExport {
  if (input.mode === 'profiles') {
    return {
      language: 'html',
      code: '<section data-motion-profile="subtle">\n  <!-- Reference only -->\n</section>',
    };
  }
  if (input.mode === 'brand') {
    return {
      language: 'css',
      code: [
        '/* Outer arcs only — canonical 180° */',
        'animation: solaris-motion-orbital-rotation',
        '  var(--solaris-motion-duration-expressive)',
        '  var(--solaris-motion-easing-fluid) 1 both;',
      ].join('\n'),
    };
  }
  if (input.mode === 'easing') {
    return {
      language: 'css',
      code: [
        '/* Reference pattern; not a verified component API */',
        'transition-property: transform;',
        'transition-duration: var(--solaris-motion-duration-medium);',
        'transition-timing-function: var(--solaris-motion-easing-fluid);',
      ].join('\n'),
    };
  }
  return {
    language: 'css',
    code: [
      '/* Reference pattern; not a verified component API */',
      `transition-property: ${propertyFor(input)};`,
      `transition-duration: var(--solaris-motion-duration-${aliasFor(input)});`,
      'transition-timing-function: var(--solaris-motion-easing-fluid);',
    ].join('\n'),
  };
}

export function buildExperimentalReference(input: LabExportInput): LabExport {
  if (input.mode === 'profiles') {
    return {
      language: 'html',
      code: '<section data-motion-profile="subtle">\n  <!-- Lab configuration -->\n</section>',
    };
  }
  if (input.mode === 'brand') {
    return {
      language: 'css',
      code: [
        '/* Lab configuration — playback speed excluded */',
        `transition: transform ${input.durationMs}ms ${input.easingCss};`,
      ].join('\n'),
    };
  }
  if (input.mode === 'spatial' && input.spatial === 'resize') {
    return {
      language: 'css',
      code: [
        '/* Lab configuration — spatial resize experimental, effective at current playback */',
        `transition-property: ${propertyFor(input)};`,
        `transition-duration: ${input.durationMs}ms;`,
        `transition-timing-function: ${input.easingCss};`,
      ].join('\n'),
    };
  }
  return {
    language: 'css',
    code: [
      '/* Lab configuration — playback speed excluded */',
      `transition-property: ${propertyFor(input)};`,
      `transition-duration: ${input.durationMs}ms;`,
      `transition-timing-function: ${input.easingCss};`,
    ].join('\n'),
  };
}
