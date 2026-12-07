describe('Solaris motion foundations', () => {
  let motionScss = '';
  let reducedScss = '';
  let profilesScss = '';
  let motionIndexScss = '';
  let keyframesScss = '';
  let mixinsScss = '';
  let themeScss = '';

  beforeAll(async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const styles = resolve(
      process.cwd(),
      'packages/angular/src/lib/core/utils/testing',
      '../../../../styles',
    );
    motionScss = readFileSync(
      resolve(styles, 'token/motion/_motion.scss'),
      'utf8',
    );
    reducedScss = readFileSync(
      resolve(styles, 'token/motion/_reduced-motion.scss'),
      'utf8',
    );
    profilesScss = readFileSync(
      resolve(styles, 'token/motion/_motion-profiles.scss'),
      'utf8',
    );
    motionIndexScss = readFileSync(
      resolve(styles, 'token/motion/_index.scss'),
      'utf8',
    );
    keyframesScss = readFileSync(
      resolve(styles, 'mixins/_motion-keyframes.scss'),
      'utf8',
    );
    mixinsScss = readFileSync(
      resolve(styles, 'mixins/_motion-mixins.scss'),
      'utf8',
    );
    themeScss = readFileSync(resolve(styles, '_theme.scss'), 'utf8');
  });

  it('freezes the pre-existing public duration and easing values', () => {
    for (const token of [
      '--solaris-motion-duration-instant: 0ms',
      '--solaris-motion-duration-fast: 150ms',
      '--solaris-motion-duration-normal: 300ms',
      '--solaris-motion-duration-slow: 600ms',
      '--solaris-motion-duration-slower: 1200ms',
      '--solaris-motion-duration-slowest: 2400ms',
      '--solaris-motion-duration-autoplay: 5000ms',
      '--solaris-motion-easing-standard: cubic-bezier(0.4, 0, 0.2, 1)',
      '--solaris-motion-easing-decelerate: cubic-bezier(0, 0, 0.2, 1)',
      '--solaris-motion-easing-accelerate: cubic-bezier(0.4, 0, 1, 1)',
      '--solaris-motion-easing-linear: linear',
      '--solaris-motion-scale-enter: 0.96',
      '--solaris-motion-scale-active: 0.97',
      '--solaris-motion-translate-sm: 4px',
    ]) {
      expect(motionScss).toContain(token);
    }
  });

  it('defines the fundamental duration scale and candidate easings', () => {
    for (const token of [
      '--solaris-motion-duration-feedback: 100ms',
      '--solaris-motion-duration-micro: 160ms',
      '--solaris-motion-duration-short: 240ms',
      '--solaris-motion-duration-medium: 320ms',
      '--solaris-motion-duration-long: 400ms',
      '--solaris-motion-duration-extended: 520ms',
      '--solaris-motion-duration-expressive: 680ms',
      '--solaris-motion-easing-precision: cubic-bezier(0.2, 0.75, 0.25, 1)',
      '--solaris-motion-easing-fluid: cubic-bezier(0.16, 1, 0.3, 1)',
      '--solaris-motion-easing-elastic: cubic-bezier(0.22, 1.12, 0.36, 1)',
    ]) {
      expect(motionScss).toContain(token);
    }
  });

  it('maps semantic aliases onto the frozen scale with token-to-token references', () => {
    expect(motionScss).toContain(
      '--solaris-motion-duration-enter: var(--solaris-motion-duration-normal)',
    );
    expect(motionScss).toContain(
      '--solaris-motion-duration-state: var(--solaris-motion-duration-fast)',
    );
    expect(motionScss).toContain(
      '--solaris-motion-duration-spatial: var(--solaris-motion-duration-normal)',
    );
    expect(motionScss).toContain(
      '--solaris-motion-spatial-distance: var(--solaris-motion-translate-sm)',
    );
    expect(motionScss).toContain('--solaris-motion-stagger-step: 0ms');
    expect(motionScss).toContain('--solaris-stagger-index: 0;');
  });

  it('zeroes every duration including autoplay and exit under reduced motion', () => {
    for (const token of [
      '--solaris-motion-duration-fast: 0ms',
      '--solaris-motion-duration-normal: 0ms',
      '--solaris-motion-duration-slow: 0ms',
      '--solaris-motion-duration-slower: 0ms',
      '--solaris-motion-duration-slowest: 0ms',
      '--solaris-motion-duration-autoplay: 0ms',
      '--solaris-motion-duration-feedback: 0ms',
      '--solaris-motion-duration-micro: 0ms',
      '--solaris-motion-duration-short: 0ms',
      '--solaris-motion-duration-medium: 0ms',
      '--solaris-motion-duration-long: 0ms',
      '--solaris-motion-duration-extended: 0ms',
      '--solaris-motion-duration-expressive: 0ms',
      '--solaris-motion-duration-enter: 0ms',
      '--solaris-motion-duration-exit: 0ms',
      '--solaris-motion-duration-state: 0ms',
      '--solaris-motion-duration-spatial: 0ms',
      '--solaris-motion-stagger-step: 0ms',
    ]) {
      expect(reducedScss).toContain(token);
      expect(themeScss).toContain(token);
    }
    expect(reducedScss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(reducedScss).toContain("[data-reduced-motion='true']");
  });

  it('keeps reduced-motion undefeated by nested aesthetic profiles', () => {
    expect(reducedScss).toContain(
      "[data-reduced-motion='true'] [data-motion-profile]",
    );
    expect(reducedScss).toContain(
      "[data-reduced-motion='true'][data-motion-profile]",
    );
    const mediaAt = reducedScss.indexOf(
      '@media (prefers-reduced-motion: reduce)',
    );
    const profileGuardAt = reducedScss.indexOf(
      '[data-motion-profile] {',
      mediaAt,
    );
    expect(profileGuardAt).toBeGreaterThan(mediaAt);
    expect(themeScss).toContain('[data-motion-profile]');
  });

  it('forwards profiles before reduced motion so accessibility wins ties', () => {
    const profilesAt = motionIndexScss.indexOf("@forward 'motion-profiles'");
    const reducedAt = motionIndexScss.indexOf("@forward 'reduced-motion'");
    expect(profilesAt).toBeGreaterThan(-1);
    expect(reducedAt).toBeGreaterThan(profilesAt);
  });

  it('defines the off profile as immediate changes without non-essential movement', () => {
    const start = profilesScss.indexOf("[data-motion-profile='off']");
    expect(start).toBeGreaterThan(-1);
    const body = profilesScss.slice(start);
    for (const token of [
      '--solaris-motion-duration-fast: 0ms',
      '--solaris-motion-duration-normal: 0ms',
      '--solaris-motion-duration-autoplay: 0ms',
      '--solaris-motion-duration-expressive: 0ms',
      '--solaris-motion-duration-enter: 0ms',
      '--solaris-motion-duration-exit: 0ms',
      '--solaris-motion-duration-state: 0ms',
      '--solaris-motion-duration-spatial: 0ms',
      '--solaris-motion-stagger-step: 0ms',
    ]) {
      expect(body).toContain(token);
    }
  });

  it('lets an explicitly selected standard scope restore the frozen defaults', () => {
    const start = profilesScss.indexOf("[data-motion-profile='standard']");
    expect(start).toBeGreaterThan(-1);
    const body = profilesScss.slice(
      start,
      profilesScss.indexOf("[data-motion-profile='subtle']"),
    );
    for (const token of [
      '--solaris-motion-duration-fast: 150ms',
      '--solaris-motion-duration-normal: 300ms',
      '--solaris-motion-duration-expressive: 680ms',
      '--solaris-motion-duration-enter: 300ms',
      '--solaris-motion-duration-exit: 150ms',
      '--solaris-motion-duration-state: 150ms',
      '--solaris-motion-duration-spatial: 300ms',
      '--solaris-motion-easing-elastic: cubic-bezier(0.22, 1.12, 0.36, 1)',
      '--solaris-motion-stagger-step: 0ms',
    ]) {
      expect(body).toContain(token);
    }
    expect(body).not.toContain('var(--solaris-motion-duration-normal)');
  });

  it('makes subtle and expressive deterministic when nested inside each other or off', () => {
    const subtle = profilesScss.slice(
      profilesScss.indexOf("[data-motion-profile='subtle']"),
      profilesScss.indexOf("[data-motion-profile='expressive']"),
    );
    for (const token of [
      '--solaris-motion-duration-fast: 150ms',
      '--solaris-motion-duration-normal: 300ms',
      '--solaris-motion-duration-exit: 150ms',
      '--solaris-motion-duration-spatial: 300ms',
    ]) {
      expect(subtle).toContain(token);
    }
    expect(subtle).toContain('var(--solaris-motion-translate-sm) / 2');
    expect(subtle).toContain(
      '--solaris-motion-easing-elastic: var(--solaris-motion-easing-standard)',
    );
    expect(subtle).toContain('--solaris-motion-stagger-step: 0ms');

    const expressive = profilesScss.slice(
      profilesScss.indexOf("[data-motion-profile='expressive']"),
    );
    for (const token of [
      '--solaris-motion-duration-fast: 150ms',
      '--solaris-motion-duration-normal: 300ms',
      '--solaris-motion-duration-exit: 150ms',
      '--solaris-motion-duration-spatial: 300ms',
      '--solaris-motion-easing-elastic: cubic-bezier(0.22, 1.12, 0.36, 1)',
    ]) {
      expect(expressive).toContain(token);
    }
    expect(expressive).toContain('var(--solaris-motion-translate-sm) * 1.5');
    expect(expressive).toContain('--solaris-motion-stagger-step: 40ms');
    expect(expressive).not.toContain(
      'easing-elastic: var(--solaris-motion-easing-standard)',
    );
  });

  it('adds opacity-only fade keyframes and profile-aware fade mixins', () => {
    expect(keyframesScss).toContain('@keyframes solaris-motion-fade-enter');
    expect(keyframesScss).toContain('@keyframes solaris-motion-fade-exit');
    expect(mixinsScss).toContain('@mixin solaris-motion-fade-enter');
    expect(mixinsScss).toContain('@mixin solaris-motion-fade-exit');
    expect(mixinsScss).toContain(
      'animation: solaris-motion-fade-enter $duration $easing both',
    );
    expect(mixinsScss).toContain(
      'animation: solaris-motion-fade-exit $duration $easing both',
    );
  });

  it('adds a capped, token-driven stagger mixin for entrances', () => {
    expect(mixinsScss).toContain('$index: var(--solaris-stagger-index)');
    expect(mixinsScss).toContain('var(--solaris-motion-stagger-step)');
    expect(mixinsScss).toContain('min(#{$index}, #{$cap})');
    expect(mixinsScss).toContain('animation-delay:');
    expect(mixinsScss).not.toContain('transition-delay:');
  });

  it('introduces no transition: all and no !important in the new motion surface', () => {
    for (const scss of [motionScss, reducedScss, profilesScss, mixinsScss]) {
      expect(scss).not.toContain('transition: all');
      expect(scss).not.toContain('!important');
    }
  });

  describe('representative interactions (Checkpoint C)', () => {
    let lib = '';
    let readSync: (path: string, encoding: 'utf8') => string = () => '';
    let resolveSync: (...parts: Array<string>) => string = () => '';
    let popoverPanelScss = '';
    let tooltipPanelScss = '';
    let collapsibleScss = '';
    let toastScss = '';
    let toastContainerHtml = '';

    function readGuardFile(relative: string): string {
      const readFileSync = readSync;
      const resolve = resolveSync;
      return readFileSync(resolve(lib, relative), 'utf8');
    }

    beforeAll(async () => {
      const path = await import('node:path');
      const fs = await import('node:fs');
      readSync = fs.readFileSync as typeof readSync;
      resolveSync = path.resolve;
      lib = resolveSync(
        process.cwd(),
        'packages/angular/src/lib/core/utils/testing',
        '../../../../lib',
      );
      const readFileSync = readSync;
      const resolve = resolveSync;
      popoverPanelScss = readFileSync(
        resolve(
          lib,
          'components/interaction/popover/component/popover-panel.component.scss',
        ),
        'utf8',
      );
      tooltipPanelScss = readFileSync(
        resolve(
          lib,
          'components/interaction/tooltip/component/tooltip-panel.component.scss',
        ),
        'utf8',
      );
      collapsibleScss = readFileSync(
        resolve(
          lib,
          'components/interaction/collapsible/component/collapsible.component.scss',
        ),
        'utf8',
      );
      toastScss = readFileSync(
        resolve(
          lib,
          'components/feedback/toast/component/toast.component.scss',
        ),
        'utf8',
      );
      toastContainerHtml = readFileSync(
        resolve(
          lib,
          'components/feedback/toast/container/toast-container.component.html',
        ),
        'utf8',
      );
    });

    it('popover anchors motion to the rendered side', () => {
      for (const side of ['start', 'end']) {
        expect(popoverPanelScss).toContain(`[data-connected-side='${side}']`);
        expect(keyframesScss).toContain(
          `@keyframes solaris-motion-overlay-enter-${side}`,
        );
        expect(keyframesScss).toContain(
          `@keyframes solaris-motion-overlay-exit-${side}`,
        );
        expect(mixinsScss).toContain(
          `@mixin solaris-motion-overlay-enter-${side}`,
        );
        expect(mixinsScss).toContain(
          `@mixin solaris-motion-overlay-exit-${side}`,
        );
      }
    });

    it('tooltip enters and leaves with fade only', () => {
      expect(tooltipPanelScss).toContain('solaris-motion-fade-enter');
      expect(tooltipPanelScss).toContain('solaris-motion-fade-exit');
      expect(tooltipPanelScss).not.toContain('solaris-motion-tooltip-enter');
      expect(tooltipPanelScss).not.toContain('solaris-motion-tooltip-exit');
    });

    it('collapsible consumes the shared expand and chevron primitives', () => {
      for (const mixin of [
        'solaris-motion-expand-panel;',
        'solaris-motion-expand-panel-open;',
        'solaris-motion-expand-inner;',
        'solaris-motion-expand-inner-open;',
        'solaris-motion-chevron;',
        'solaris-motion-chevron-open;',
      ]) {
        expect(collapsibleScss).toContain(`@include solaris-motion.${mixin}`);
      }
    });

    it('toast staggers entrances only under an explicit opt-in', () => {
      expect(toastContainerHtml).toContain('--solaris-stagger-index');
      expect(toastScss).toContain(
        ':host-context(.solaris-toast-container[data-stagger])',
      );
      expect(toastScss).toContain(
        '@include solaris-motion.solaris-motion-stagger;',
      );
    });

    it('toast loading spinner stays static under the off profile', () => {
      expect(toastScss).toContain(":host-context([data-motion-profile='off'])");
    });

    it('every color-only motion site ships the doubled guard', () => {
      const guardFiles = [
        'components/data-display/card/component/card.component.scss',
        'components/forms/date/component/calendar.component.scss',
        'components/forms/form-field/component/form-field.component.scss',
        'components/forms/option/component/option.component.scss',
        'components/forms/selection-card/component/selection-card.component.scss',
        'components/navigation/breadcrumb/component/breadcrumb.component.scss',
        'components/navigation/tabs/components/tab-panel/component/tab-panel.component.scss',
        'components/overlay/dialog/components/header/component/dialog-header.component.scss',
      ];
      for (const file of guardFiles) {
        const scss = readGuardFile(file);
        expect(scss).toContain('@media (prefers-reduced-motion: reduce)');
        expect(scss).toContain("[data-reduced-motion='true']");
        expect(scss).not.toContain('transition: all');
      }
    });
  });

  describe('institutional motion (Checkpoint E)', () => {
    it('defines the orbital rotation as a single 180-degree one-shot', () => {
      expect(keyframesScss).toContain(
        '@keyframes solaris-motion-orbital-rotation',
      );
      expect(keyframesScss).toContain('transform: rotate(0deg)');
      expect(keyframesScss).toContain('transform: rotate(180deg)');
      expect(mixinsScss).toContain('@mixin solaris-motion-orbital-rotation');
      expect(mixinsScss).toContain(
        'animation: solaris-motion-orbital-rotation $duration $easing 1 both',
      );
    });

    it('runs the rotation on the expressive step with the fluid easing', () => {
      expect(mixinsScss).toContain(
        '$duration: var(--solaris-motion-duration-expressive)',
      );
      expect(mixinsScss).toContain(
        '$easing: var(--solaris-motion-easing-fluid)',
      );
    });

    it('rotates the arcs group around its own geometric center', () => {
      expect(mixinsScss).toContain('transform-box: fill-box');
      expect(mixinsScss).toContain('transform-origin: center');
    });

    it('keeps opacity and scale constant with no loop or effects', () => {
      const start = mixinsScss.indexOf(
        '@mixin solaris-motion-orbital-rotation',
      );
      const body = mixinsScss.slice(start, start + 1200);
      expect(body).not.toContain('infinite');
      expect(body).not.toContain('opacity');
      expect(body).not.toContain('scale(');
      expect(body).not.toContain('glow');
      expect(body).not.toContain('blur');
    });
  });
});
