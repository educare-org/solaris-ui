import { TestBed } from '@angular/core/testing';

import {
  SolarisThemeService,
  SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
  SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
} from './solaris-theme.service';
import { provideSolarisTheme } from '../provider/provide-solaris-theme';

describe('SolarisThemeService', () => {
  it('should provide default values when no config is provided', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisTheme()],
    });

    const service = TestBed.inject(SolarisThemeService);

    expect(service.colorScheme).toBe('system');
    expect(service.density).toBe('normal');
    expect(service.reducedMotion).toBe('auto');
  });

  it('should use provided config values', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTheme({
          colorScheme: 'dark',
          density: 'compact',
          reducedMotion: 'reduce',
        }),
      ],
    });

    const service = TestBed.inject(SolarisThemeService);

    expect(service.colorScheme).toBe('dark');
    expect(service.density).toBe('compact');
    expect(service.reducedMotion).toBe('reduce');
  });

  it('should return system when only some config values are set', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTheme({
          density: 'compact',
        }),
      ],
    });

    const service = TestBed.inject(SolarisThemeService);

    expect(service.colorScheme).toBe('system');
    expect(service.density).toBe('compact');
    expect(service.reducedMotion).toBe('auto');
  });

  it('should be injectable without any provider', () => {
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisThemeService);

    expect(service.colorScheme).toBe('system');
    expect(service.density).toBe('normal');
    expect(service.reducedMotion).toBe('auto');
  });

  it('should fall back to the --solaris-density-default CSS variable', () => {
    document.documentElement.style.setProperty(
      '--solaris-density-default',
      'compact',
    );
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisThemeService);

    expect(service.density).toBe('compact');
    document.documentElement.style.removeProperty('--solaris-density-default');
  });

  it('should read density from the data-density-default attribute', () => {
    document.documentElement.setAttribute(
      SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
      'comfortable',
    );
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisThemeService);

    expect(service.density).toBe('comfortable');
    document.documentElement.removeAttribute(SOLARIS_DENSITY_DEFAULT_ATTRIBUTE);
  });

  it('should prefer the data-density-default attribute over the CSS variable', () => {
    document.documentElement.setAttribute(
      SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
      'compact',
    );
    document.documentElement.style.setProperty(
      '--solaris-density-default',
      'comfortable',
    );
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisThemeService);

    expect(service.density).toBe('compact');
    document.documentElement.removeAttribute(SOLARIS_DENSITY_DEFAULT_ATTRIBUTE);
    document.documentElement.style.removeProperty('--solaris-density-default');
  });

  it('should ignore an invalid data-density-default attribute value', () => {
    document.documentElement.setAttribute(
      SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
      'cozy',
    );
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisThemeService);

    expect(service.density).toBe('normal');
    document.documentElement.removeAttribute(SOLARIS_DENSITY_DEFAULT_ATTRIBUTE);
  });

  it('should default to the obsidian preset without configuration', () => {
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SolarisThemeService).preset).toBe('obsidian');
  });

  it('should prefer an explicit preset config value', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisTheme({ preset: 'graphite' })],
    });

    expect(TestBed.inject(SolarisThemeService).preset).toBe('graphite');
  });

  it('should read the preset from the data-preset-default attribute', () => {
    document.documentElement.setAttribute(
      SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      'graphite',
    );
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SolarisThemeService).preset).toBe('graphite');
    document.documentElement.removeAttribute(SOLARIS_PRESET_DEFAULT_ATTRIBUTE);
  });

  it('should fall back to the preset CSS variable', () => {
    document.documentElement.style.setProperty(
      '--solaris-preset-default',
      'graphite',
    );
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SolarisThemeService).preset).toBe('graphite');
    document.documentElement.style.removeProperty('--solaris-preset-default');
  });

  it('should prefer the preset attribute over the CSS variable', () => {
    document.documentElement.setAttribute(
      SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      'obsidian',
    );
    document.documentElement.style.setProperty(
      '--solaris-preset-default',
      'graphite',
    );
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SolarisThemeService).preset).toBe('obsidian');
    document.documentElement.removeAttribute(SOLARIS_PRESET_DEFAULT_ATTRIBUTE);
    document.documentElement.style.removeProperty('--solaris-preset-default');
  });

  it('should ignore an invalid preset attribute value', () => {
    document.documentElement.setAttribute(
      SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      'carbon',
    );
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SolarisThemeService).preset).toBe('obsidian');
    document.documentElement.removeAttribute(SOLARIS_PRESET_DEFAULT_ATTRIBUTE);
  });

  describe('preset-aware density default', () => {
    it('should default to compact without configuration under graphite', () => {
      document.documentElement.setAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
        'graphite',
      );
      TestBed.configureTestingModule({});

      expect(TestBed.inject(SolarisThemeService).density).toBe('compact');
      document.documentElement.removeAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      );
    });

    it('should default to normal without configuration under obsidian', () => {
      document.documentElement.setAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
        'obsidian',
      );
      TestBed.configureTestingModule({});

      expect(TestBed.inject(SolarisThemeService).density).toBe('normal');
      document.documentElement.removeAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      );
    });

    it('should prefer the preset CSS variable for the density default', () => {
      document.documentElement.style.setProperty(
        '--solaris-preset-default',
        'graphite',
      );
      TestBed.configureTestingModule({});

      expect(TestBed.inject(SolarisThemeService).density).toBe('compact');
      document.documentElement.style.removeProperty('--solaris-preset-default');
    });

    it('should prefer an explicit density over the preset default', () => {
      document.documentElement.setAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
        'graphite',
      );
      TestBed.configureTestingModule({
        providers: [provideSolarisTheme({ density: 'comfortable' })],
      });

      expect(TestBed.inject(SolarisThemeService).density).toBe('comfortable');
      document.documentElement.removeAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      );
    });

    it('should prefer the density attribute over the preset default', () => {
      document.documentElement.setAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
        'graphite',
      );
      document.documentElement.setAttribute(
        SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
        'normal',
      );
      TestBed.configureTestingModule({});

      expect(TestBed.inject(SolarisThemeService).density).toBe('normal');
      document.documentElement.removeAttribute(
        SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
      );
      document.documentElement.removeAttribute(
        SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
      );
    });
  });

  describe('applyOverlayThemeContext', () => {
    it('should copy the origin preset and theme scope onto the overlay', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const origin = document.createElement('div');
      origin.setAttribute('data-preset', 'graphite');
      origin.setAttribute('data-theme', 'dark');
      document.body.appendChild(origin);
      const overlay = document.createElement('div');

      service.applyOverlayThemeContext(overlay, origin);

      expect(overlay.getAttribute('data-preset')).toBe('graphite');
      expect(overlay.getAttribute('data-theme')).toBe('dark');
      origin.remove();
    });

    it('should resolve the nearest scoped ancestor of the origin', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const scope = document.createElement('section');
      scope.setAttribute('data-preset', 'graphite');
      const trigger = document.createElement('button');
      scope.appendChild(trigger);
      document.body.appendChild(scope);
      const overlay = document.createElement('div');

      service.applyOverlayThemeContext(overlay, trigger);

      expect(overlay.getAttribute('data-preset')).toBe('graphite');
      expect(overlay.hasAttribute('data-theme')).toBe(false);
      scope.remove();
    });

    it('should preserve an independent overlay scope', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const origin = document.createElement('div');
      origin.setAttribute('data-preset', 'graphite');
      document.body.appendChild(origin);
      const overlay = document.createElement('div');
      overlay.setAttribute('data-preset', 'obsidian');
      overlay.setAttribute('data-theme', 'light');

      service.applyOverlayThemeContext(overlay, origin);

      expect(overlay.getAttribute('data-preset')).toBe('obsidian');
      expect(overlay.getAttribute('data-theme')).toBe('light');
      origin.remove();
    });

    it('should leave the overlay untouched without any scoped context', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const overlay = document.createElement('div');
      const trigger = document.createElement('button');
      document.body.appendChild(trigger);

      service.applyOverlayThemeContext(overlay, trigger);

      expect(overlay.hasAttribute('data-preset')).toBe(false);
      expect(overlay.hasAttribute('data-theme')).toBe(false);
      trigger.remove();
    });

    it('should update a reused overlay when the origin scope changes', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const first = document.createElement('div');
      first.setAttribute('data-preset', 'graphite');
      first.setAttribute('data-theme', 'dark');
      const second = document.createElement('div');
      second.setAttribute('data-theme', 'light');
      document.body.append(first, second);
      const overlay = document.createElement('div');

      service.applyOverlayThemeContext(overlay, first);

      expect(overlay.getAttribute('data-preset')).toBe('graphite');
      expect(overlay.getAttribute('data-theme')).toBe('dark');

      service.applyOverlayThemeContext(overlay, second);

      expect(overlay.hasAttribute('data-preset')).toBe(false);
      expect(overlay.getAttribute('data-theme')).toBe('light');
      first.remove();
      second.remove();
    });

    it('should keep simultaneous overlays from distinct origins isolated', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const graphiteOrigin = document.createElement('div');
      graphiteOrigin.setAttribute('data-preset', 'graphite');
      const obsidianOrigin = document.createElement('div');
      obsidianOrigin.setAttribute('data-preset', 'obsidian');
      obsidianOrigin.setAttribute('data-theme', 'dark');
      document.body.append(graphiteOrigin, obsidianOrigin);
      const firstOverlay = document.createElement('div');
      const secondOverlay = document.createElement('div');

      service.applyOverlayThemeContext(firstOverlay, graphiteOrigin);
      service.applyOverlayThemeContext(secondOverlay, obsidianOrigin);

      expect(firstOverlay.getAttribute('data-preset')).toBe('graphite');
      expect(firstOverlay.hasAttribute('data-theme')).toBe(false);
      expect(secondOverlay.getAttribute('data-preset')).toBe('obsidian');
      expect(secondOverlay.getAttribute('data-theme')).toBe('dark');
      graphiteOrigin.remove();
      obsidianOrigin.remove();
    });

    it('should propagate the origin density scope onto the overlay', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const origin = document.createElement('div');
      origin.setAttribute('data-preset', 'graphite');
      origin.setAttribute('data-density', 'compact');
      document.body.appendChild(origin);
      const overlay = document.createElement('div');

      service.applyOverlayThemeContext(overlay, origin);

      expect(overlay.getAttribute('data-preset')).toBe('graphite');
      expect(overlay.getAttribute('data-density')).toBe('compact');
      origin.remove();
    });

    it('should clear a stale propagated density when the origin has none', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const dense = document.createElement('div');
      dense.setAttribute('data-density', 'comfortable');
      const plain = document.createElement('button');
      document.body.append(dense, plain);
      const overlay = document.createElement('div');

      service.applyOverlayThemeContext(overlay, dense);

      expect(overlay.getAttribute('data-density')).toBe('comfortable');

      service.applyOverlayThemeContext(overlay, plain);

      expect(overlay.hasAttribute('data-density')).toBe(false);
      dense.remove();
      plain.remove();
    });

    it('should preserve a static overlay scope across reuses from distinct origins', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const first = document.createElement('div');
      first.setAttribute('data-preset', 'graphite');
      first.setAttribute('data-theme', 'dark');
      const second = document.createElement('div');
      second.setAttribute('data-preset', 'graphite');
      second.setAttribute('data-theme', 'light');
      document.body.append(first, second);
      const overlay = document.createElement('div');
      overlay.setAttribute('data-preset', 'obsidian');
      overlay.setAttribute('data-theme', 'light');

      service.applyOverlayThemeContext(overlay, first);

      expect(overlay.getAttribute('data-preset')).toBe('obsidian');
      expect(overlay.getAttribute('data-theme')).toBe('light');

      service.applyOverlayThemeContext(overlay, second);

      expect(overlay.getAttribute('data-preset')).toBe('obsidian');
      expect(overlay.getAttribute('data-theme')).toBe('light');
      first.remove();
      second.remove();
    });

    it('should not launder a static value matching the first origin into propagated state', () => {
      TestBed.configureTestingModule({});
      const service = TestBed.inject(SolarisThemeService);
      const first = document.createElement('div');
      first.setAttribute('data-theme', 'dark');
      const second = document.createElement('div');
      second.setAttribute('data-theme', 'light');
      document.body.append(first, second);
      const overlay = document.createElement('div');
      overlay.setAttribute('data-theme', 'dark');

      service.applyOverlayThemeContext(overlay, first);
      service.applyOverlayThemeContext(overlay, second);

      expect(overlay.getAttribute('data-theme')).toBe('dark');
      first.remove();
      second.remove();
    });
  });
});
