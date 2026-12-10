import { test, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import enUS from '../src/app/translation/en-US.json';
import ptBR from '../src/app/translation/pt-BR.json';
import es419 from '../src/app/translation/es-419.json';
import {
  DEFAULT_PREFERENCES,
  LAB_PREFERENCES_KEY,
  type LabLocale,
} from '../src/app/model/preferences.model';

const dictionaries = { 'en-US': enUS, 'pt-BR': ptBR, 'es-419': es419 };

function text(locale: LabLocale, key: string): string {
  return dictionaries[locale][`design-lab.${key}` as keyof typeof enUS];
}

async function openControls(
  page: Page,
  locale: LabLocale = 'en-US',
): Promise<void> {
  const toggle = page.getByRole('button', {
    name: text(locale, 'tune'),
    exact: true,
  });
  if (
    (await toggle.isVisible()) &&
    (await toggle.getAttribute('aria-expanded')) === 'false'
  )
    await toggle.click();
}

async function selectOption(
  page: Page,
  id: string,
  label: string,
): Promise<void> {
  const trigger = page.locator(`#${id}`).getByRole('combobox');
  await trigger.click();
  await page.getByRole('option', { name: label, exact: true }).click();
  await expect(trigger).toContainText(label);
}

async function changeLocale(page: Page, locale: LabLocale): Promise<void> {
  await selectOption(page, 'lab-language', text(locale, `locale.${locale}`));
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
}

async function setCheckbox(checkbox: Locator, checked: boolean): Promise<void> {
  if ((await checkbox.isChecked()) !== checked)
    await checkbox.locator('..').click();
  await expect(checkbox).toBeChecked({ checked });
}

async function cssValue(
  page: Page,
  selector: string,
  property: string,
): Promise<string> {
  return page
    .locator(selector)
    .evaluate(
      (element, name) =>
        getComputedStyle(element).getPropertyValue(name).trim(),
      property,
    );
}

async function preferences(page: Page): Promise<typeof DEFAULT_PREFERENCES> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? 'null'),
    LAB_PREFERENCES_KEY,
  );
}

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    await page
      .locator('.inspector')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
}

test('uses production controls, equivalent native references and real local fonts', async ({
  page,
}) => {
  const errors: string[] = [];
  const remoteRequests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!['127.0.0.1', 'localhost'].includes(new URL(request.url()).hostname))
      remoteRequests.push(request.url());
  });
  await page.goto('/');
  await page.evaluate(async () => {
    await Promise.all(
      [
        '400 14px "Instrument Sans"',
        '400 14px "IBM Plex Mono"',
        '500 14px "IBM Plex Mono"',
        '400 14px "Geist Sans"',
      ].map((font) => document.fonts.load(font)),
    );
  });
  const loaded = await page.evaluate(() =>
    Array.from(document.fonts)
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family.replaceAll('"', '')),
  );
  expect(loaded).toEqual(
    expect.arrayContaining(['Instrument Sans', 'IBM Plex Mono', 'Geist Sans']),
  );
  expect(
    await page
      .locator('.brand img')
      .evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
  ).toBe(true);
  await expect(page.locator('solaris-select')).toHaveCount(12);
  await expect(page.locator('select')).toHaveCount(0);
  await expect(page.locator('solaris-checkbox')).toHaveCount(3);
  await expect(page.locator('app-foundation-specimen')).toHaveCount(2);
  await expect(
    page.locator('app-foundation-specimen [solaris-button]'),
  ).toHaveCount(0);
  const original = await cssValue(page, '#current-name', 'font-family');
  const shellBackground = await cssValue(page, '.lab', 'background-color');
  await openControls(page);
  await selectOption(page, 'accent', text('en-US', 'option.cobalt'));
  await selectOption(page, 'radius', text('en-US', 'option.soft'));
  await selectOption(page, 'font', text('en-US', 'option.geist'));
  expect(await cssValue(page, '#candidate-name', 'border-radius')).toBe('8px');
  expect(await cssValue(page, '#candidate-name', 'font-family')).toContain(
    'Geist',
  );
  expect(await cssValue(page, '#current-name', 'font-family')).toBe(original);
  expect(await cssValue(page, '.lab', 'background-color')).toBe(
    shellBackground,
  );
  expect(remoteRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('renders responsive select options with the trigger font', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await changeLocale(page, 'pt-BR');
  await openControls(page, 'pt-BR');
  for (const appearance of ['light', 'dark'] as const) {
    await selectOption(
      page,
      'lab-appearance',
      text('pt-BR', `option.${appearance}`),
    );
    for (const id of ['lab-language', 'lab-appearance', 'preview-appearance']) {
      const trigger = page.locator(`#${id}`).getByRole('combobox');
      const family = await trigger.evaluate(
        (element) => getComputedStyle(element).fontFamily,
      );
      expect(family).toContain('Geist Sans');
      await trigger.click();
      const options = page.getByRole('option');
      await expect(options.first()).toBeVisible();
      for (const option of await options.all()) {
        await expect(option).toHaveCSS('font-family', family);
      }
      await page.screenshot({
        path: testInfo.outputPath(`${appearance}-${id}-font.png`),
        animations: 'disabled',
      });
      await page.getByRole('option', { selected: true }).click();
    }
  }
});

test('persists the complete experiment and independent lab preferences through refresh', async ({
  page,
}) => {
  await page.goto('/');
  await selectOption(page, 'lab-appearance', text('en-US', 'option.dark'));
  await setCheckbox(page.locator('.lab__header').getByRole('checkbox'), true);
  await changeLocale(page, 'pt-BR');
  await openControls(page, 'pt-BR');
  for (const [id, option] of [
    ['preview-appearance', 'light'],
    ['palette', 'carbon'],
    ['accent', 'iris'],
    ['font', 'geist'],
    ['type-scale', 'reading'],
    ['weight', '500'],
    ['density', 'comfortable'],
    ['radius', 'soft'],
    ['border', 'defined'],
    ['elevation', 'lifted'],
  ])
    await selectOption(page, id, text('pt-BR', `option.${option}`));
  await setCheckbox(page.locator('.inspector').getByRole('checkbox'), true);
  await setCheckbox(
    page.getByRole('checkbox', {
      name: text('pt-BR', 'override'),
      exact: true,
    }),
    false,
  );
  const stored = await preferences(page);
  expect(stored).toMatchObject({
    locale: 'pt-BR',
    shellAppearance: 'dark',
    shellHighContrast: true,
    localOverride: false,
    configuration: {
      appearance: 'light',
      highContrast: true,
      palette: 'carbon',
      accent: 'iris',
      font: 'geist',
      typography: 'reading',
      weight: '500',
      density: 'comfortable',
      radius: 'soft',
      border: 'defined',
      elevation: 'lifted',
    },
  });
  await page.addInitScript(() => {
    const appearances: string[] = [];
    Object.defineProperty(window, '__labFirstAppearances', {
      value: appearances,
    });
    new MutationObserver(() => {
      const lab = document.querySelector('.lab');
      if (lab && appearances.length === 0)
        appearances.push(lab.getAttribute('data-lab-appearance') ?? '');
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  await expect(page.locator('.lab')).toHaveAttribute(
    'data-lab-appearance',
    'dark',
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    'high-contrast-dark',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('.current-foundations')).toHaveAttribute(
    'data-theme',
    'high-contrast',
  );
  await expect(
    page.locator('.comparison .candidate-foundations'),
  ).toHaveAttribute('data-preview-appearance', 'light');
  await expect.poll(() => preferences(page)).toEqual(stored);
  expect(
    await page.evaluate(() => Reflect.get(window, '__labFirstAppearances')),
  ).toEqual(['dark']);
  await expect(page).toHaveTitle(
    `${text('pt-BR', 'brandLabel')} — ${text('pt-BR', 'foundations')}`,
  );
});

test('tracks System and resets only the candidate, not appearance or language preferences', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await selectOption(page, 'lab-appearance', text('en-US', 'option.dark'));
  await changeLocale(page, 'es-419');
  await openControls(page, 'es-419');
  await selectOption(
    page,
    'preview-appearance',
    text('es-419', 'option.system'),
  );
  await expect(page.locator('.current-foundations')).toHaveAttribute(
    'data-theme',
    'light',
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('.current-foundations')).toHaveAttribute(
    'data-theme',
    'dark',
  );
  await setCheckbox(page.locator('.inspector').getByRole('checkbox'), true);
  await selectOption(page, 'radius', text('es-419', 'option.soft'));
  await selectOption(page, 'density', text('es-419', 'option.comfortable'));
  await page
    .getByRole('button', { name: text('es-419', 'reset'), exact: true })
    .click();
  await expect
    .poll(() => preferences(page))
    .toMatchObject({
      locale: 'es-419',
      shellAppearance: 'dark',
      configuration: {
        ...DEFAULT_PREFERENCES.configuration,
        appearance: 'system',
        highContrast: true,
      },
      localOverride: true,
    });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-419');
  await expect(page.locator('.current-foundations')).toHaveAttribute(
    'data-theme',
    'high-contrast-dark',
  );
});

test('uses safe defaults for invalid storage and remains interactive when storage is unavailable', async ({
  page,
}) => {
  await page.addInitScript(
    (key) =>
      localStorage.setItem(
        key,
        '{"version":1,"locale":"unknown","shellAppearance":"evil","configuration":{"radius":"99px","highContrast":"true"}}',
      ),
    LAB_PREFERENCES_KEY,
  );
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await expect(page.locator('.lab')).toHaveAttribute(
    'data-lab-appearance',
    'light',
  );
  await expect.poll(() => preferences(page)).toEqual(DEFAULT_PREFERENCES);
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', {
      value: () => {
        throw new DOMException('Unavailable', 'SecurityError');
      },
    });
    Object.defineProperty(Storage.prototype, 'setItem', {
      value: () => {
        throw new DOMException('Unavailable', 'QuotaExceededError');
      },
    });
  });
  await page.reload();
  await changeLocale(page, 'es-419');
  await selectOption(page, 'lab-appearance', text('es-419', 'option.dark'));
  await expect(page.locator('.lab')).toHaveAttribute(
    'data-lab-appearance',
    'dark',
  );
  await expect(
    page.getByRole('heading', { name: text('es-419', 'title'), exact: true }),
  ).toBeVisible();
});

test('supports Solaris select keyboard interaction, named controls and selection semantics', async ({
  page,
}) => {
  await page.goto('/');
  await openControls(page);
  const trigger = page.getByRole('combobox', {
    name: text('en-US', 'mode'),
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('listbox')).toBeVisible();
  await expect(page.getByRole('option', { selected: true })).toHaveText(
    text('en-US', 'option.light'),
  );
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(trigger).toContainText(text('en-US', 'option.dark'));
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).not.toBeVisible();
  await expect(trigger).toBeFocused();
  const duplicateIds = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[id]'))
      .map((element) => element.id)
      .filter((id, index, ids) => ids.indexOf(id) !== index),
  );
  expect(duplicateIds).toEqual([]);
  for (const combo of await page.getByRole('combobox').all())
    await expect(combo).toHaveAccessibleName(/\S/);
});

test('preserves native specimen interactions and local instance scopes', async ({
  page,
}) => {
  await page.goto('/');
  await openControls(page);
  await selectOption(page, 'accent', text('en-US', 'option.iris'));
  const inherited = page.locator('.scope-study > :first-child .demo-button');
  const local = page.locator('[data-testid="local-scope"] .demo-button');
  const background = (locator: typeof inherited) =>
    locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(await background(inherited)).not.toBe(await background(local));
  await setCheckbox(
    page.getByRole('checkbox', {
      name: text('en-US', 'override'),
      exact: true,
    }),
    false,
  );
  expect(await background(inherited)).toBe(await background(local));
  const candidate = page.locator('app-foundation-specimen').nth(1);
  await candidate
    .getByLabel(text('en-US', 'specimen.label'))
    .fill('Focused workspace');
  await candidate
    .getByRole('button', { name: text('en-US', 'specimen.save'), exact: true })
    .click();
  await expect(candidate.getByRole('status')).toHaveText(
    text('en-US', 'specimen.saved'),
  );
  await expect(
    candidate.getByRole('button', {
      name: text('en-US', 'specimen.disabled'),
      exact: true,
    }),
  ).toBeDisabled();
});

test('exports, copies and restores keyboard focus with real Solaris actions', async ({
  page,
  context,
}, testInfo) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await openControls(page);
  await selectOption(page, 'accent', text('en-US', 'option.vermilion'));
  await page
    .getByRole('button', { name: text('en-US', 'export'), exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox')).toBeFocused();
  const exported = JSON.parse(await dialog.getByRole('textbox').inputValue());
  expect(exported.configuration.accent).toBe('vermilion');
  await dialog
    .getByRole('button', { name: text('en-US', 'copy'), exact: true })
    .click();
  await expect(dialog.getByRole('status')).toHaveText(text('en-US', 'copied'));
  expect(
    JSON.parse(await page.evaluate(() => navigator.clipboard.readText())),
  ).toEqual(exported);
  await page.screenshot({ path: testInfo.outputPath('export.png') });
  await page.keyboard.press('Tab');
  await expect(
    dialog.getByRole('button', { name: text('en-US', 'close'), exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: text('en-US', 'export'), exact: true }),
  ).toBeFocused();
});

test('keeps desktop scroll regions independent and navigates sections without trapping the wheel', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  const desktop = testInfo.project.name !== 'mobile';
  const main = page.locator('main');
  if (desktop) {
    const initialInspector = await page
      .locator('.inspector')
      .evaluate((element) => element.scrollTop);
    const header = await page.locator('.lab__header').boundingBox();
    await main.hover();
    await page.mouse.wheel(0, 700);
    await expect
      .poll(() => main.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    expect(
      await page.locator('.inspector').evaluate((element) => element.scrollTop),
    ).toBe(initialInspector);
    expect(await page.locator('.lab__header').boundingBox()).toEqual(header);
    expect(
      await page.evaluate(() => ({
        y: scrollY,
        overflow: document.documentElement.scrollHeight > innerHeight,
      })),
    ).toEqual({ y: 0, overflow: false });
    const navBox = await page.locator('.lab__navigation').boundingBox();
    expect(Math.round((navBox?.y ?? 0) + (navBox?.height ?? 0))).toBe(1080);
    const mainPosition = await main.evaluate((element) => element.scrollTop);
    await page.locator('.inspector').hover();
    await page.mouse.wheel(0, 700);
    await expect
      .poll(() =>
        page.locator('.inspector').evaluate((element) => element.scrollTop),
      )
      .toBeGreaterThan(0);
    expect(await main.evaluate((element) => element.scrollTop)).toBe(
      mainPosition,
    );
  }
  const nav = page.locator(
    desktop ? '.lab__navigation nav' : '.mobile-toolbar nav',
  );
  await nav
    .getByRole('link', { name: text('en-US', 'navigationScope') })
    .click();
  await expect(page.locator('#scope')).toBeInViewport();
  expect(
    await cssValue(page, desktop ? 'main' : 'html', 'scroll-behavior'),
  ).toBe('smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await cssValue(page, desktop ? 'main' : 'html', 'scroll-behavior'),
  ).toBe('auto');
  await nav
    .getByRole('link', { name: text('en-US', 'navigationOverview') })
    .click();
  await expect(page.locator('#overview')).toBeInViewport();
  await expectNoHorizontalOverflow(page);
});

test('audits light, dark and high contrast with keyboard focus and touch-sized production controls', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await openControls(page);
  for (const appearance of ['light', 'dark'] as const) {
    await selectOption(
      page,
      'lab-appearance',
      text('en-US', `option.${appearance}`),
    );
    await selectOption(
      page,
      'preview-appearance',
      text('en-US', `option.${appearance}`),
    );
    for (const highContrast of [false, true]) {
      await setCheckbox(
        page.locator('.lab__header').getByRole('checkbox'),
        highContrast,
      );
      await setCheckbox(
        page.locator('.inspector').getByRole('checkbox'),
        highContrast,
      );
      expect(await page.locator('[data-pass="false"]').count()).toBe(0);
      const audit = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(audit.violations).toEqual([]);
      await page.locator('#candidate-name').focus();
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() =>
          document.activeElement?.matches(':focus-visible'),
        ),
      ).toBe(true);
      await page
        .locator('app-foundation-specimen')
        .nth(1)
        .screenshot({
          path: testInfo.outputPath(
            `${appearance}-${highContrast ? 'hc' : 'standard'}-focus.png`,
          ),
        });
    }
  }
  if (testInfo.project.name === 'mobile') {
    for (const id of [
      'lab-language',
      'lab-appearance',
      'preview-appearance',
      'radius',
    ]) {
      const select = page.locator(`#${id}`);
      const trigger = select.getByRole('combobox');
      const target = await select.boundingBox();
      expect(target?.height).toBeGreaterThanOrEqual(44);
      for (const y of [3, (target?.height ?? 0) - 3]) {
        await select.click({ position: { x: 10, y } });
        await expect(page.getByRole('listbox')).toBeVisible();
        await page.getByRole('option', { selected: true }).click();
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      }
    }
    for (const control of await page.locator('solaris-checkbox').all()) {
      const checkbox = control.getByRole('checkbox');
      const label = checkbox.locator('..');
      const target = await label.boundingBox();
      expect(target?.height).toBeGreaterThanOrEqual(44);
      expect(target?.width).toBeGreaterThanOrEqual(44);
      const checked = await checkbox.isChecked();
      await label.click({ position: { x: 5, y: (target?.height ?? 0) - 3 } });
      await expect(checkbox).toBeChecked({ checked: !checked });
      await checkbox.press('Space');
      await expect(checkbox).toBeChecked({ checked });
    }
    expect(
      await page
        .locator('#candidate-name')
        .evaluate((element) => element.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44);
  }
});

test('keeps canonical brand assets visible in forced colors independently of lab appearance', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  for (const [system, lab] of [
    ['dark', 'light'],
    ['light', 'dark'],
  ] as const) {
    await page.emulateMedia({
      forcedColors: 'active',
      colorScheme: system,
      reducedMotion: 'reduce',
    });
    await selectOption(page, 'lab-appearance', text('en-US', `option.${lab}`));
    const image = page.locator('.brand img');
    await expect
      .poll(() =>
        image.evaluate((element: HTMLImageElement) => element.currentSrc),
      )
      .toContain(`lockup-horizontal-on-${system}.svg`);
    await expect
      .poll(() =>
        image.evaluate(
          (element: HTMLImageElement) =>
            element.complete && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`forced-colors-${system}.png`),
      animations: 'disabled',
    });
  }
});

test('keeps the responsive inspector in reading and focus order without duplicating state', async ({
  page,
}) => {
  await page.goto('/');
  await openControls(page);
  await selectOption(page, 'radius', text('en-US', 'option.soft'));
  for (const width of [900, 901, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openControls(page);
    await expect(page.locator('#experiment-controls')).toHaveCount(1);
    await expect(page.locator('#radius').getByRole('combobox')).toContainText(
      text('en-US', 'option.soft'),
    );
    expect(
      await page.locator('#experiment-controls').evaluate((inspector) => {
        const main = document.querySelector('main');
        return (
          !!main &&
          !!(
            inspector.compareDocumentPosition(main) &
            Node.DOCUMENT_POSITION_FOLLOWING
          )
        );
      }),
    ).toBe(width <= 900);
    if (width <= 900) {
      const toggle = page.getByRole('button', {
        name: text('en-US', 'tune'),
        exact: true,
      });
      await toggle.focus();
      await page.keyboard.press('Tab');
      await expect(page.locator('#experiment-controls')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(
        page.locator('#preview-appearance').getByRole('combobox'),
      ).toBeFocused();
    }
  }
});

for (const locale of ['en-US', 'pt-BR', 'es-419'] as const) {
  test(`renders responsive controls and translated labels in ${locale}`, async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await changeLocale(page, locale);
    const widths =
      testInfo.project.name === 'mobile' ? [390, 320] : [1280, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({
        width,
        height: testInfo.project.name === 'mobile' ? 844 : 1080,
      });
      await openControls(page, locale);
      for (const appearance of ['light', 'dark'] as const) {
        await selectOption(
          page,
          'lab-appearance',
          text(locale, `option.${appearance}`),
        );
        await selectOption(
          page,
          'preview-appearance',
          text(locale, `option.${appearance}`),
        );
        await expectNoHorizontalOverflow(page);
        if (testInfo.project.name === 'mobile') {
          expect(
            await page.locator('.mobile-toolbar nav a').evaluateAll((links) => {
              const boxes = links.map((link) => link.getBoundingClientRect());
              return boxes.every(
                (box, index) =>
                  index === 0 || box.left >= boxes[index - 1].right,
              );
            }),
          ).toBe(true);
        }
        await expect(
          page.getByRole('combobox', {
            name: text(locale, 'radius'),
            exact: true,
          }),
        ).toHaveAccessibleName(text(locale, 'radius'));
        await expect(page.locator('#radius-label')).toHaveText(
          text(locale, 'radius'),
        );
        expect(await page.locator('.lab').innerText()).not.toMatch(
          /design-lab\.[a-z]/,
        );
        if (testInfo.project.name !== 'mobile') {
          const navWidth = await page
            .locator('.lab__navigation')
            .evaluate((element) => element.getBoundingClientRect().width);
          const inspectorWidth = await page
            .locator('.inspector')
            .evaluate((element) => element.getBoundingClientRect().width);
          expect(navWidth).toBeGreaterThanOrEqual(200);
          expect(navWidth).toBeLessThanOrEqual(224);
          expect(inspectorWidth).toBeGreaterThanOrEqual(300);
          expect(inspectorWidth).toBeLessThanOrEqual(340);
          await page
            .locator('main')
            .evaluate((element) =>
              element.scrollTo({ top: 0, behavior: 'instant' }),
            );
          await page
            .locator('.inspector')
            .evaluate((element) =>
              element.scrollTo({ top: 0, behavior: 'instant' }),
            );
          await page.screenshot({
            path: testInfo.outputPath(`${locale}-${width}-${appearance}.png`),
          });
          await page.locator('.inspector').evaluate((element) =>
            element.scrollTo({
              top: element.scrollHeight,
              behavior: 'instant',
            }),
          );
          await page.screenshot({
            path: testInfo.outputPath(
              `${locale}-${width}-${appearance}-parameters.png`,
            ),
          });
        } else {
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
          await page.screenshot({
            path: testInfo.outputPath(`${locale}-${width}-${appearance}.png`),
          });
          await page.locator('#experiment-controls').screenshot({
            path: testInfo.outputPath(
              `${locale}-${width}-${appearance}-parameters.png`,
            ),
          });
        }
      }
    }
  });
}
