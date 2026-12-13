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
  });
});
