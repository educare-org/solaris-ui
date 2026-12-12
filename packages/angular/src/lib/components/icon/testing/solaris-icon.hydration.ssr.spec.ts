/// @vitest-environment jsdom
import '@angular/compiler';
import { APP_ID, Component, signal } from '@angular/core';
import {
  bootstrapApplication,
  provideClientHydration,
  type BootstrapContext,
} from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
} from '@angular/platform-server';
import { SolarisIconComponent } from '@educarehq/solaris-ui';
import { provideSolarisIconSet } from '@educarehq/solaris-ui';
import {
  SOLARIS_ICON_CANCEL,
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_X,
} from '@educarehq/solaris-ui/icons';
import {
  cleanupHydrationScenario,
  assertHydrationClean,
  hydrateFromHtml,
  renderServerHtml,
} from '../../../testing/hydration/hydration-harness';

function svgIds(): string[] {
  return [...document.querySelectorAll('svg [id]')].map(
    (el) => el.getAttribute('id') ?? '',
  );
}

function maskTargets(): string[] {
  const targets: string[] = [];
  for (const el of [...document.querySelectorAll('svg [mask]')]) {
    const mask = el.getAttribute('mask') ?? '';
    const match = /url\(#([^)]+)\)/.exec(mask);
    if (match?.[1]) targets.push(match[1]);
  }
  return targets;
}

describe('SolarisIcon hydration and isolation', () => {
  it('keeps repeated mask instances isolated with unique ids', async () => {
    const tag = 'solaris-icon-matrix-repeated';
    @Component({
      selector: tag,
      standalone: true,
      imports: [SolarisIconComponent],
      providers: [provideSolarisIconSet([SOLARIS_ICON_CANCEL])],
      template: `
        <solaris-icon name="cancel" variant="solid" />
        <solaris-icon name="cancel" variant="solid" />
      `,
    })
    class RepeatedHost {}
    const ssrHtml = await renderServerHtml(RepeatedHost, tag);
    const result = await hydrateFromHtml(RepeatedHost, ssrHtml);
    assertHydrationClean(result, 'repeated');

    expect(document.querySelectorAll('solaris-icon svg').length).toBe(2);
    const ids = svgIds();
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const target of maskTargets()) {
      expect(ids).toContain(target);
    }
    cleanupHydrationScenario(result);
  });

  it('assigns fresh unique scopes to dynamically created icons', async () => {
    const tag = 'solaris-icon-matrix-dynamic';
    @Component({
      selector: tag,
      standalone: true,
      imports: [SolarisIconComponent],
      providers: [provideSolarisIconSet([SOLARIS_ICON_CHECK, SOLARIS_ICON_X])],
      template: `
        <solaris-icon name="check" />
        @if (show()) {
          <solaris-icon name="x" />
        }
      `,
    })
    class DynamicHost {
      readonly show = signal(false);
    }
    const ssrHtml = await renderServerHtml(DynamicHost, tag);
    const result = await hydrateFromHtml(DynamicHost, ssrHtml);
    assertHydrationClean(result, 'dynamic');
    expect(document.querySelectorAll('solaris-icon svg').length).toBe(1);
    cleanupHydrationScenario(result);
  });

  it('scopes instance ids per application id', async () => {
    @Component({
      selector: 'solaris-icon-matrix-app-shared',
      standalone: true,
      imports: [SolarisIconComponent],
      providers: [provideSolarisIconSet([SOLARIS_ICON_CANCEL])],
      template: `<solaris-icon name="cancel" variant="solid" />`,
    })
    class SharedHost {}

    async function renderWithAppId(appId: string): Promise<string> {
      return renderApplication(
        (context: BootstrapContext) =>
          bootstrapApplication(
            SharedHost,
            {
              providers: [
                { provide: APP_ID, useValue: appId },
                provideClientHydration(),
                provideServerRendering(),
              ],
            },
            context,
          ),
        {
          document:
            '<html><head></head><body><solaris-icon-matrix-app-shared></solaris-icon-matrix-app-shared></body></html>',
          url: '/',
        },
      );
    }

    const htmlA = await renderWithAppId('app-a');
    const htmlB = await renderWithAppId('app-b');
    expect(htmlA).toContain('solaris-icon-app-a-1-cancel-solid-mask');
    expect(htmlB).toContain('solaris-icon-app-b-1-cancel-solid-mask');
    expect(htmlA).not.toContain('solaris-icon-app-b-1');
  });

  it('renders deterministically across server renders', async () => {
    const tag = 'solaris-icon-matrix-deterministic';
    @Component({
      selector: tag,
      standalone: true,
      imports: [SolarisIconComponent],
      providers: [provideSolarisIconSet([SOLARIS_ICON_CHECK])],
      template: `<solaris-icon name="check" />`,
    })
    class DeterministicHost {}
    const first = await renderServerHtml(DeterministicHost, tag);
    const second = await renderServerHtml(DeterministicHost, tag);
    expect(first).toBe(second);
  });
});
