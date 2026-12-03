import { expect, test, type Page } from '@playwright/test';

// Exception: public contract — 04R-A regression coverage for deterministic profiles and reduced-motion precedence on frozen public literals.
test.describe('Motion profiles — nested scopes and reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/motion/lab');
    await expect(page.locator('h1')).toContainText('Motion Lab');
  });

  // Exception: test-only — browsers serialize computed values canonically (`.15s`, `.22`); normalize to authored form before comparing.
  function normalizeComputed(value: string): string {
    return value
      .replace(/(^|[(, ])(\.\d)/g, '$10$2')
      .replace(/^([\d.]+)s$/, (_, seconds: string) => {
        const ms = Math.round(Number(seconds) * 1000);
        return `${ms}ms`;
      });
  }

  async function computed(
    page: Page,
    setup: string,
    targetId: string,
  ): Promise<Record<string, string>> {
    const raw = await page.evaluate(
      ({ html, id }) => {
        const host = document.createElement('div');
        host.setAttribute('data-testid', 'profile-probe-host');
        host.innerHTML = html;
        document.body.append(host);
        const target = host.querySelector(`#${id}`) as HTMLElement;
        const style = getComputedStyle(target);
        const out: Record<string, string> = {};
        for (const token of [
          '--solaris-motion-duration-fast',
          '--solaris-motion-duration-normal',
          '--solaris-motion-duration-exit',
          '--solaris-motion-duration-spatial',
          '--solaris-motion-stagger-step',
          '--solaris-motion-spatial-distance',
          '--solaris-motion-easing-elastic',
        ]) {
          out[token] = style.getPropertyValue(token).trim();
        }
        host.remove();
        return out;
      },
      { html: setup, id: targetId },
    );
    const normalized: Record<string, string> = {};
    for (const [token, value] of Object.entries(raw)) {
      normalized[token] = normalizeComputed(value);
    }
    return normalized;
  }

  test('standard nested inside expressive restores the defaults', async ({
    page,
  }) => {
    const values = await computed(
      page,
      `<div data-motion-profile="expressive"><div data-motion-profile="standard" id="probe"></div></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '150ms',
      '--solaris-motion-duration-normal': '300ms',
      '--solaris-motion-duration-exit': '150ms',
      '--solaris-motion-duration-spatial': '300ms',
      '--solaris-motion-stagger-step': '0ms',
      '--solaris-motion-spatial-distance': '4px',
    });
  });

  test('standard nested inside off restores motion', async ({ page }) => {
    const values = await computed(
      page,
      `<div data-motion-profile="off"><div data-motion-profile="standard" id="probe"></div></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '150ms',
      '--solaris-motion-duration-exit': '150ms',
      '--solaris-motion-stagger-step': '0ms',
    });
  });

  test('expressive nested inside subtle restores the elastic signature', async ({
    page,
  }) => {
    const values = await computed(
      page,
      `<div data-motion-profile="subtle"><div data-motion-profile="expressive" id="probe"></div></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '150ms',
      '--solaris-motion-stagger-step': '40ms',
      '--solaris-motion-easing-elastic': 'cubic-bezier(0.22, 1.12, 0.36, 1)',
    });
  });

  test('subtle nested inside expressive neutralises elasticity', async ({
    page,
  }) => {
    const values = await computed(
      page,
      `<div data-motion-profile="expressive"><div data-motion-profile="subtle" id="probe"></div></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-stagger-step': '0ms',
      '--solaris-motion-easing-elastic': 'cubic-bezier(0.4, 0, 0.2, 1)',
    });
  });

  test('off zeroes duration-exit explicitly', async ({ page }) => {
    const values = await computed(
      page,
      `<div data-motion-profile="off" id="probe"></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '0ms',
      '--solaris-motion-duration-exit': '0ms',
      '--solaris-motion-duration-spatial': '0ms',
      '--solaris-motion-stagger-step': '0ms',
    });
  });

  test('reduced-motion attribute defeats a nested expressive profile', async ({
    page,
  }) => {
    const values = await computed(
      page,
      `<div data-reduced-motion="true"><div data-motion-profile="expressive" id="probe"></div></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '0ms',
      '--solaris-motion-duration-exit': '0ms',
      '--solaris-motion-stagger-step': '0ms',
    });
  });

  test('reduced-motion attribute on the same element defeats expressive', async ({
    page,
  }) => {
    const values = await computed(
      page,
      `<div data-reduced-motion="true" data-motion-profile="expressive" id="probe"></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '0ms',
      '--solaris-motion-duration-exit': '0ms',
      '--solaris-motion-stagger-step': '0ms',
    });
  });

  test('os reduced-motion defeats a nested expressive profile', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const values = await computed(
      page,
      `<div data-motion-profile="expressive" id="probe"></div>`,
      'probe',
    );
    expect(values).toMatchObject({
      '--solaris-motion-duration-fast': '0ms',
      '--solaris-motion-duration-exit': '0ms',
      '--solaris-motion-stagger-step': '0ms',
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });

  test('dynamic profile and preference changes settle synchronously', async ({
    page,
  }) => {
    const settled = await page.evaluate(() => {
      const host = document.createElement('div');
      host.innerHTML = `<div data-motion-profile="expressive" id="probe"></div>`;
      document.body.append(host);
      const target = host.querySelector('#probe') as HTMLElement;
      const read = (): string =>
        getComputedStyle(target)
          .getPropertyValue('--solaris-motion-stagger-step')
          .trim();
      const expressive = read();
      target.setAttribute('data-motion-profile', 'off');
      const off = read();
      target.setAttribute('data-motion-profile', 'standard');
      const standard = read();
      host.remove();
      return { expressive, off, standard };
    });
    expect(settled).toMatchObject({
      expressive: '40ms',
      off: '0ms',
      standard: '0ms',
    });
  });
});
