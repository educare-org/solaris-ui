import { test, expect } from '@playwright/test';
import type { Page, Locator } from '@playwright/test';

test.describe('segmented-control distribution geometry', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/navigation/segmented-control');
    await expect(page.locator('h1')).toBeVisible();
  });

  function distributionSection(page: Page): Locator {
    return page.locator('app-docs-section[anchor="distribution"]');
  }

  function appearancesSection(page: Page): Locator {
    return page.locator('app-docs-section[anchor="appearances"]');
  }

  function demoControl(panel: Locator, name: string): Locator {
    return panel.getByRole('radiogroup', { name, exact: true });
  }

  async function openPanel(
    page: Page,
    value: 'intrinsic' | 'uniform' | 'stretch',
  ): Promise<Locator> {
    const section = distributionSection(page);
    const tab = section.locator(`solaris-tab[value="${value}"]`);
    await tab.scrollIntoViewIfNeeded();
    await tab.evaluate((element: HTMLElement) => element.click());
    const panel = section.locator(`solaris-tab-panel[value="${value}"]`);
    await expect(panel).toBeVisible();
    return panel;
  }

  async function itemWidths(control: Locator): Promise<number[]> {
    await expect(control).toBeVisible();
    const items = control.locator('solaris-segmented-item');
    await expect(items).toHaveCount(3);
    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().width),
    );
    return boxes;
  }

  test('intrinsic keeps independent widths per option', async ({ page }) => {
    const panel = await openPanel(page, 'intrinsic');
    const [short, , long] = await itemWidths(demoControl(panel, 'Intrinsic'));
    expect(short).toBeGreaterThan(0);
    expect(long - short).toBeGreaterThan(2);
  });

  test('uniform equalizes widths while staying compact', async ({ page }) => {
    const panel = await openPanel(page, 'uniform');
    const control = demoControl(panel, 'Uniform');
    const [first, second, third] = await itemWidths(control);
    expect(Math.abs(first - second)).toBeLessThanOrEqual(1);
    expect(Math.abs(second - third)).toBeLessThanOrEqual(1);
    const truncation = await control.evaluate((element) =>
      [...element.querySelectorAll('solaris-segmented-item')].map((item) => {
        const inner = item.querySelector('.solaris-segmented-item__inner');
        if (!inner) return 0;
        return inner.scrollWidth - inner.clientWidth;
      }),
    );
    for (const overflow of truncation) {
      // Exception: subpixel-rounding — scrollWidth/clientWidth are integers;
      // Exception: subpixel-rounding — equal 1fr columns land on fractional
      // Exception: subpixel-rounding — pixels, so rounding alone can report a
      // Exception: subpixel-rounding — 2px delta across font environments.
      expect(overflow).toBeLessThanOrEqual(2);
    }
    const hostWidth = (await control.boundingBox())?.width ?? 0;
    const panelWidth = (await panel.boundingBox())?.width ?? 0;
    expect(hostWidth).toBeGreaterThan(0);
    expect(panelWidth).toBeGreaterThan(0);
    expect(hostWidth).toBeLessThan(panelWidth * 0.95);
  });

  test('stretch fills the available width with equal options', async ({
    page,
  }) => {
    const panel = await openPanel(page, 'stretch');
    const control = demoControl(panel, 'Stretch');
    const [first, second, third] = await itemWidths(control);
    expect(Math.abs(first - second)).toBeLessThanOrEqual(1);
    expect(Math.abs(second - third)).toBeLessThanOrEqual(1);
    const metrics =
      (await control.evaluate((element) => {
        const parent = element.parentElement;
        if (!parent) return null;
        const style = getComputedStyle(parent);
        return {
          host: element.getBoundingClientRect().width,
          content:
            parent.clientWidth -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight),
        };
      })) ?? null;
    expect(metrics).not.toBeNull();
    const { host, content } = metrics as { host: number; content: number };
    expect(host).toBeGreaterThan(0);
    expect(Math.abs(host - content)).toBeLessThanOrEqual(4);
  });

  test('plain renders the tonal indicator without an outer surface', async ({
    page,
  }) => {
    const section = appearancesSection(page);
    const tab = section.locator('solaris-tab[value="plain"]');
    await tab.scrollIntoViewIfNeeded();
    await tab.evaluate((element: HTMLElement) => element.click());
    const panel = section.locator('solaris-tab-panel[value="plain"]');
    await expect(panel).toBeVisible();
    const control = demoControl(panel, 'Plain');
    await expect(control).toBeVisible();
    const indicator = control.locator(
      ':scope .solaris-segmented-control__indicator',
    );
    await expect(indicator).toBeVisible();
    const colors = await indicator.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        borderColor: style.borderTopColor,
        boxShadow: style.boxShadow,
      };
    });
    expect(colors.boxShadow).toBe('none');
    expect(colors.borderColor).toBe('rgba(0, 0, 0, 0)');
    expect(colors.background).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('indicator tracks consecutive selections without resetting', async ({
    page,
  }) => {
    const panel = await openPanel(page, 'intrinsic');
    const control = demoControl(panel, 'Intrinsic');
    const items = control.locator('solaris-segmented-item');
    const indicator = control.locator('.solaris-segmented-control__indicator');
    await items.nth(0).scrollIntoViewIfNeeded();
    await items.nth(0).click();
    await items.nth(2).click();
    await expect
      .poll(
        async () => {
          const indicatorBox = await indicator.boundingBox();
          const targetBox = await items.nth(2).boundingBox();
          if (!indicatorBox || !targetBox) return Number.POSITIVE_INFINITY;
          return Math.abs(indicatorBox.x - targetBox.x);
        },
        { timeout: 5000 },
      )
      .toBeLessThanOrEqual(2);
  });

  for (const width of [390, 320]) {
    test(`no page-level horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/navigation/segmented-control');
      await expect(page.locator('h1')).toBeVisible();
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
    });
  }

  test('selection still works at 200% zoom', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'CSS zoom is Chromium-only');
    await page.evaluate(() => {
      document.body.style.setProperty('zoom', '200%');
    });
    const panel = await openPanel(page, 'uniform');
    const control = demoControl(panel, 'Uniform');
    const items = control.locator('solaris-segmented-item');
    await expect(items).toHaveCount(3);
    await items.nth(2).evaluate((element: HTMLElement) => element.click());
    await expect(items.nth(2)).toHaveAttribute('data-selected', 'true');
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
  });
});
