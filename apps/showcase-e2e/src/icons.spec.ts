import { test, expect } from '@playwright/test';
import { IconsPageObject } from './pages/icons.po';

test.describe('Icons', () => {
  let icons: IconsPageObject;

  test.beforeEach(async ({ page }) => {
    await page.goto('/icons');
    await expect(
      page.getByRole('heading', { name: 'Icons', exact: true }),
    ).toBeVisible();
    icons = new IconsPageObject(page);
  });

  test('lists reviewed icons by default', async () => {
    await expect(icons.gridItems()).toHaveCount(18);
  });

  test('lists all built-in icons with the All review filter', async () => {
    await icons.reviewFilter('All').click();
    await expect(icons.gridItems()).toHaveCount(227);
  });

  test('filters legacy icons by review state', async () => {
    await icons.reviewFilter('Legacy').click();
    await expect(icons.gridItems()).toHaveCount(209);
    await expect(icons.iconItem('bookmark')).toBeVisible();
  });

  test('filters icons by search', async () => {
    await icons.reviewFilter('All').click();
    await icons.search('bookmark');
    await expect(icons.gridItems()).toHaveCount(2);
    await expect(icons.iconItem('bookmark')).toBeVisible();
  });

  test('finds icons by keyword in another language', async () => {
    await icons.reviewFilter('All').click();
    await icons.search('save');
    await expect(icons.gridItems()).toHaveCount(2);
    await expect(icons.iconItem('bookmark')).toBeVisible();
    await expect(icons.iconItem('save')).toBeVisible();
  });

  test('shows empty state when no icon matches', async () => {
    await icons.search('nonexistent-icon');
    await expect(icons.gridItems()).toHaveCount(0);
    await expect(
      icons.pageInstance.locator('.icons-showcase__empty'),
    ).toBeVisible();
  });

  test('restricts dedicated-only availability under Solid', async () => {
    await icons.reviewFilter('All').click();
    await icons.variantTab('Solid').click();
    await expect(icons.gridItems()).toHaveCount(227);
    await icons.availabilityFilter('Dedicated only').click();
    await expect(icons.gridItems()).toHaveCount(176);
    await expect(icons.iconItem('heart')).toBeVisible();
  });

  test('keeps outline icons visible without fallback badges', async () => {
    await icons.reviewFilter('All').click();
    await icons.variantTab('Outline').click();
    await expect(icons.fallbackItems()).toHaveCount(0);
    await expect(icons.iconItem('check')).toBeVisible();
  });

  test('customizer changes width for all icons', async () => {
    const slider = icons.widthSlider();
    await slider.fill('48');

    await expect(icons.widthValue()).toHaveText('48px');

    const icon = icons.itemIcon('check');
    await expect(icon).toHaveCSS('width', '48px');
  });

  test('customizer changes color for all icons', async () => {
    await icons.colorSwatch('Primary').click();

    const icon = icons.itemIcon('check');
    await expect(icon).toHaveCSS('color', 'rgb(63, 93, 202)');
    await expect(icons.colorPicker()).toHaveCSS(
      'background-color',
      'rgb(63, 93, 202)',
    );
  });

  test('customizer shows hex value for standard swatch', async () => {
    await icons.colorSwatch('Warning').click();
    await expect(icons.colorHexInput()).toBeVisible();
    await expect(icons.colorHexInput()).toHaveValue(/#[0-9a-fA-F]{6}/);
  });

  test('customizer shows hex input for custom color', async () => {
    await icons.colorPicker().evaluate((el) => {
      const input = el as HTMLInputElement;
      input.value = '#ff0000';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await expect(icons.colorHexInput()).toHaveValue('#ff0000');
    await expect(icons.itemIcon('check')).toHaveCSS('color', 'rgb(255, 0, 0)');
  });

  test('customizer edits color via hex input', async () => {
    await icons.colorPicker().evaluate((el) => {
      const input = el as HTMLInputElement;
      input.value = '#00ff00';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await icons.colorHexInput().fill('#0000ff');
    await icons.colorHexInput().press('Enter');
    await expect(icons.itemIcon('check')).toHaveCSS('color', 'rgb(0, 0, 255)');
  });

  test('customizer inherit color resets styling', async () => {
    await icons.colorSwatch('Primary').click();
    await icons.colorSwatch('Inherit').click();

    const icon = icons.itemIcon('check');
    await expect(icon).not.toHaveCSS('color', 'rgb(63, 93, 202)');
  });

  test('reveals usage snippet and copies it on click', async ({
    page,
    browserName,
  }) => {
    await icons.iconItem('check').click();
    await expect(icons.usageSection()).toBeVisible();
    await expect(icons.usageSnippet()).toHaveText(
      '<solaris-icon name="check" variant="outline" />',
    );

    if (browserName === 'chromium') {
      await page
        .context()
        .grantPermissions(['clipboard-read', 'clipboard-write']);
    }

    await icons.copyButton().click();
    await expect(icons.copyButtonCopiedState()).toBeVisible();
    await expect(icons.copyButtonIcon()).toBeVisible();

    if (browserName === 'chromium') {
      const clipboard = await page.evaluate(() =>
        navigator.clipboard.readText(),
      );
      expect(clipboard).toBe('<solaris-icon name="check" variant="outline" />');
    }
  });

  test('usage snippet pins the effective variant', async () => {
    await icons.variantTab('Solid').click();
    await icons.iconItem('heart').click();
    await expect(icons.usageSnippet()).toHaveText(
      '<solaris-icon name="heart" variant="solid" />',
    );
  });

  test('usage snippet reproduces the primary color', async () => {
    await icons.colorSwatch('Primary').click();
    await icons.iconItem('check').click();
    const snippet = await icons.usageSnippet().textContent();
    expect(snippet).toContain('variant="outline"');
    expect(snippet).toContain('style="color: var(--solaris-primary-solid)"');
  });

  test('switching to Solid flags outline-only icons as fallback', async () => {
    await icons.reviewFilter('All').click();
    await icons.variantTab('Solid').click();
    await expect(icons.iconItem('check')).toBeVisible();
    await expect(
      icons.iconItem('check').locator('.icons-showcase__item-badge'),
    ).toHaveText('Outline fallback');
  });

  test('usage sheet copy button reverts to copy icon after a delay', async ({
    page,
    browserName,
  }) => {
    await icons.iconItem('check').click();

    if (browserName === 'chromium') {
      await page
        .context()
        .grantPermissions(['clipboard-read', 'clipboard-write']);
    }

    await icons.copyButton().click();
    await expect(icons.copyButtonCopiedState()).toBeVisible();

    await expect(icons.copyButtonCopiedState()).toHaveCount(0, {
      timeout: 5000,
    });
  });

  test('usage dialog is centered with spacing', async () => {
    await icons.iconItem('check').click();
    const panel = icons.usagePanel();
    await expect(panel).toBeVisible();

    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(720);

    const viewport = await icons.pageInstance.viewportSize();
    expect(box!.x).toBeGreaterThan(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
  });

  test('usage dialog enables the backdrop', async () => {
    await icons.iconItem('check').click();
    const container = icons.usageDialogContainer();
    await expect(container).toHaveAttribute('data-backdrop', 'true');
  });

  test('usage sheet shows a square preview beside the title', async () => {
    await icons.iconItem('check').click();

    const main = icons.pageInstance.locator('.icon-usage-sheet__main');
    const preview = icons.pageInstance.locator('.icon-usage-sheet__preview');
    const info = icons.pageInstance.locator('.icon-usage-sheet__info');

    await expect(main).toBeVisible();
    await expect(preview).toBeVisible();
    await expect(info).toBeVisible();

    const previewBox = await preview.boundingBox();
    expect(previewBox).not.toBeNull();
    expect(previewBox!.width).toBeCloseTo(previewBox!.height, 0);
  });

  test('usage sheet uses the standard dialog close button', async () => {
    await icons.iconItem('check').click();
    await expect(icons.usageStandardCloseButton()).toBeVisible();
    await expect(icons.usageCloseButton()).toBeVisible();
  });

  test('usage sheet closes via close button', async () => {
    await icons.iconItem('check').click();
    await expect(icons.usageSheet()).toBeVisible();

    await icons.usageCloseButton().click();
    await expect(icons.usageSheet()).toHaveCount(0);
  });

  test('locks background scroll while the usage dialog is open', async () => {
    await icons.iconItem('check').click();
    await expect(icons.usageSheet()).toBeVisible();

    await icons.pageInstance.evaluate(() => window.scrollBy(0, 200));
    const scrollY = await icons.pageInstance.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
  });

  test('selecting another icon updates the single usage sheet', async () => {
    await icons.iconItem('check').click();
    await expect(icons.usageSnippet()).toHaveText(
      '<solaris-icon name="check" variant="outline" />',
    );

    await icons.usageCloseButton().click();
    await icons.reviewFilter('All').click();
    await icons.iconItem('chevron-right').click();

    await expect(icons.usageSheet()).toHaveCount(1);
    await expect(icons.usageSnippet()).toHaveText(
      '<solaris-icon name="chevron-right" variant="outline" />',
    );
  });

  test('opens the usage sheet from the keyboard', async () => {
    await icons.iconItem('check').focus();
    await expect(icons.iconItem('check')).toBeFocused();
    await icons.pageInstance.keyboard.press('Enter');
    await expect(icons.usageSheet()).toBeVisible();
    await expect(icons.usageSnippet()).toHaveText(
      '<solaris-icon name="check" variant="outline" />',
    );
  });

  test('stroke customizer changes stroke width', async () => {
    await icons.strokeSlider().fill('3');

    await expect(icons.itemSvg('check')).toHaveAttribute('stroke-width', '3');
  });

  test('absolute-stroke limitation is explained', async () => {
    await expect(
      icons.pageInstance.getByText(
        'Keeps painted thickness only on Outline without own colors',
      ),
    ).toBeVisible();
  });
});
