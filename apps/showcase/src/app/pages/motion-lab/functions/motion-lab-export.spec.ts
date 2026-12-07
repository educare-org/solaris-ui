import {
  buildExperimentalReference,
  buildProductionReference,
} from './motion-lab-export';

describe('motion-lab-export', () => {
  it('builds token references without concrete values', () => {
    const reference = buildProductionReference({
      mode: 'spatial',
      spatial: 'resize',
      durationMs: 400,
      easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
    expect(reference.language).toBe('css');
    expect(reference.code).toContain('var(--solaris-motion-duration-spatial)');
    expect(reference.code).toContain('var(--solaris-motion-easing-fluid)');
    expect(reference.code).not.toContain('400ms');
  });

  it('builds experimental values without the playback speed', () => {
    const reference = buildExperimentalReference({
      mode: 'easing',
      spatial: 'resize',
      durationMs: 600,
      easingCss: 'cubic-bezier(0.5, 0, 0.5, 1)',
    });
    expect(reference.code).toContain('600ms');
    expect(reference.code).toContain('cubic-bezier(0.5, 0, 0.5, 1)');
    expect(reference.code).not.toContain('var(--solaris-motion');
  });

  it('reports the spatial resize effective duration at the current playback', () => {
    const reference = buildExperimentalReference({
      mode: 'spatial',
      spatial: 'resize',
      durationMs: 640,
      easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
    expect(reference.code).toContain('grid-template-columns');
    expect(reference.code).toContain('640ms');
    expect(reference.code).toContain('cubic-bezier(0.16, 1, 0.3, 1)');
    expect(reference.code).toContain('effective at current playback');
  });

  it('keeps the stagger experimental reference on nominal duration', () => {
    const reference = buildExperimentalReference({
      mode: 'spatial',
      spatial: 'stagger',
      durationMs: 400,
      easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
    expect(reference.code).toContain('transform');
    expect(reference.code).toContain('400ms');
    expect(reference.code).toContain('playback speed excluded');
  });

  it('keeps the orbital brand contract fixed', () => {
    const production = buildProductionReference({
      mode: 'brand',
      spatial: 'resize',
      durationMs: 680,
      easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
    expect(production.code).toContain('solaris-motion-orbital-rotation');
    expect(production.code).toContain(
      'var(--solaris-motion-duration-expressive)',
    );
    const experimental = buildExperimentalReference({
      mode: 'brand',
      spatial: 'resize',
      durationMs: 680,
      easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
    expect(experimental.code).toContain('680ms');
  });
});
