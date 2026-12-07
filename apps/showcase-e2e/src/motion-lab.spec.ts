import { expect, test, type Page } from '@playwright/test';

// Exception: test-only — R2 Experience page selectors track inventoried motion-lab.html testids; assertions read observable behavior only.

async function openMode(page: Page, mode: string): Promise<void> {
  const label = mode.charAt(0).toUpperCase() + mode.slice(1);
  await page.getByRole('tab', { name: label, exact: true }).click();
  await expect(
    page.locator(`.motion-lab__stage[data-mode="${mode}"]`),
  ).toBeVisible();
}

function bezierNumbers(css: string | null): number[] {
  const match = (css ?? '').match(/cubic-bezier\(([^)]+)\)/);
  if (!match) return [];
  return match[1].split(',').map((part) => Number(part.trim()));
}

test.describe('Motion Lab', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/motion/lab');
    await expect(page.locator('h1')).toContainText('Motion Lab');
  });

  test('switches studies so only one study is visible at a time', async ({
    page,
  }) => {
    const easingTab = page.getByRole('tab', { name: 'Easing', exact: true });
    await expect(easingTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('easing-comparison')).toBeVisible();

    await openMode(page, 'brand');
    await expect(
      page.getByRole('tab', { name: 'Brand', exact: true }),
    ).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('orbital-symbol')).toBeVisible();
    await expect(page.getByTestId('easing-comparison')).toBeHidden();
    await expect(page.getByTestId('spatial-grid')).toBeHidden();

    // Exception: test-only — ArrowRight from brand wraps to the first study (profiles).
    await page.getByRole('tab', { name: 'Brand', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(
      page.locator('.motion-lab__stage[data-mode="profiles"]'),
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Profiles', exact: true }),
    ).toBeFocused();
    await expect(
      page.locator('.motion-lab__profile-grid').first(),
    ).toBeVisible();
    await expect(page.getByTestId('orbital-symbol')).toBeHidden();
  });

  test('plays easing movers from origin to destination', async ({ page }) => {
    const mover = page.locator('.motion-lab__easing-mover').first();
    const geometry = await mover.evaluate((el) => {
      const track = el.parentElement as HTMLElement;
      return {
        start: Number(track.dataset['start'] ?? 0),
        distance: Number(track.dataset['distance'] ?? 0),
      };
    });
    expect(geometry.distance).toBeGreaterThan(50);
    const offset = (): Promise<number> =>
      mover.evaluate((el) => {
        const moverRect = el.getBoundingClientRect();
        const trackRect = el.parentElement?.getBoundingClientRect();
        return moverRect.left - (trackRect?.left ?? 0);
      });
    expect(await offset()).toBeCloseTo(geometry.start, 0);

    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);

    await mover.evaluate((el) => {
      const animation = el.getAnimations()[0];
      if (animation) {
        animation.pause();
        animation.currentTime = 200;
      }
    });
    const mid = await offset();
    expect(mid).toBeGreaterThan(geometry.start + 2);
    expect(mid).toBeLessThan(geometry.start + geometry.distance);
    await mover.evaluate((el) => el.getAnimations()[0]?.play());

    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const settled = await offset();
    expect(settled).toBeCloseTo(geometry.start + geometry.distance, 0);
  });

  test('interrupts easing mid-flight and retargets from the current state', async ({
    page,
  }) => {
    const mover = page.locator('.motion-lab__easing-mover').first();
    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);

    // Exception: test-only — second play reverses direction as the inline progress target flips while the prior animation cancels mid-flight.
    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    expect(
      await mover.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue('--solaris-lab-p'),
      ),
    ).toBe('0');

    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const geometry = await mover.evaluate((el) => ({
      start: Number((el.parentElement as HTMLElement).dataset['start'] ?? 0),
      distance: Number(
        (el.parentElement as HTMLElement).dataset['distance'] ?? 0,
      ),
    }));
    const offset = await mover.evaluate((el) => {
      const moverRect = el.getBoundingClientRect();
      const trackRect = el.parentElement?.getBoundingClientRect();
      return moverRect.left - (trackRect?.left ?? 0);
    });
    expect(offset).toBeCloseTo(geometry.start, 0);
  });

  test('reset returns easing movers to the origin', async ({ page }) => {
    const mover = page.locator('.motion-lab__easing-mover').first();
    await page.getByTestId('play-motion').click();
    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });

    await page.getByTestId('reset-motion').click();
    const journey = await mover.evaluate((el) => ({
      start: Number((el.parentElement as HTMLElement).dataset['start'] ?? 0),
    }));
    await expect
      .poll(async () =>
        mover.evaluate((el) => {
          const moverRect = el.getBoundingClientRect();
          const trackRect = el.parentElement?.getBoundingClientRect();
          return moverRect.left - (trackRect?.left ?? 0);
        }),
      )
      .toBeCloseTo(journey.start, 0);
    expect(
      await mover.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue('--solaris-lab-p'),
      ),
    ).toBe('0');
  });

  test('playback speed scales the running animation rate', async ({ page }) => {
    const speed = page.getByTestId('playback-speed');
    await expect(speed.getByRole('radio', { name: '0.5×' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await speed.getByRole('radio', { name: '0.5×' }).click();
    await expect(speed.getByRole('radio', { name: '0.5×' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(page.getByTestId('motion-inspector-state')).toContainText(
      '0.5×',
    );

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    // Exception: test-only — speed rides playbackRate; the base duration stays 400ms.
    const timing = await mover.evaluate((el) => ({
      duration: el.getAnimations()[0]?.effect?.getTiming?.()?.duration ?? null,
      rate: el.getAnimations()[0]?.playbackRate ?? null,
    }));
    expect(timing.duration).toBe(400);
    expect(timing.rate).toBe(0.5);
  });

  test('edits the custom curve with the keyboard', async ({ page }) => {
    const custom = page.locator('.motion-lab__easing-mover').nth(4);
    const before = bezierNumbers(await custom.getAttribute('data-easing'));
    expect(before).toHaveLength(4);

    const handle = page.locator('.motion-lab__curve-handle').first();
    await handle.scrollIntoViewIfNeeded();
    await handle.focus();
    await expect(handle).toBeFocused();
    await page.keyboard.press('ArrowRight');

    const after = bezierNumbers(await custom.getAttribute('data-easing'));
    expect(after).toHaveLength(4);
    expect(after[0]).toBeGreaterThan(before[0]);
    await expect(
      page
        .locator('.motion-lab__inspector .motion-lab__preset-grid button')
        .nth(4),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('motion-inspector-technical')).toContainText(
      'cubic-bezier',
    );
  });

  test('edits the custom curve with numeric inputs', async ({ page }) => {
    const custom = page.locator('.motion-lab__easing-mover').nth(4);
    const input = page
      .locator('.motion-lab__coordinate-grid solaris-form-field')
      .nth(0)
      .locator('input');
    await input.scrollIntoViewIfNeeded();
    await input.fill('0.5');

    await expect
      .poll(
        async () => bezierNumbers(await custom.getAttribute('data-easing'))[0],
      )
      .toBeCloseTo(0.5, 5);
    await expect(
      page
        .locator('.motion-lab__inspector .motion-lab__preset-grid button')
        .nth(4),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('drags the curve handle to reshape the custom easing', async ({
    page,
  }) => {
    const custom = page.locator('.motion-lab__easing-mover').nth(4);
    const before = bezierNumbers(await custom.getAttribute('data-easing'));
    expect(before).toHaveLength(4);

    const handle = page.locator('.motion-lab__curve-handle').first();
    await handle.scrollIntoViewIfNeeded();
    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    const startX = box!.x + box!.width / 2;
    const startY = box!.y + box!.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 60, startY, { steps: 5 });
    await page.mouse.up();

    await expect
      .poll(
        async () => bezierNumbers(await custom.getAttribute('data-easing'))[0],
      )
      .not.toBe(before[0]);
    const after = bezierNumbers(await custom.getAttribute('data-easing'));
    expect(Math.abs(after[0] - before[0])).toBeGreaterThan(0.05);
  });

  test('represents overshoot past the mapped destination within the lane', async ({
    page,
  }) => {
    for (const [index, value] of [
      [0, '0'],
      [1, '1.5'],
      [2, '0.45'],
      [3, '1.5'],
    ] as Array<[number, string]>) {
      const input = page
        .locator('.motion-lab__coordinate-grid solaris-form-field')
        .nth(index)
        .locator('input');
      await input.scrollIntoViewIfNeeded();
      await input.fill(value);
    }

    const custom = page.locator('.motion-lab__easing-mover').nth(4);
    await expect
      .poll(async () => bezierNumbers(await custom.getAttribute('data-easing')))
      .toEqual([0, 1.5, 0.45, 1.5]);

    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => custom.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    // Exception: test-only — raw progress overshoots the mapped dest inside the lane.
    const probe = await page.evaluate(() => {
      const mover = document.querySelectorAll(
        '.motion-lab__easing-mover',
      )[4] as HTMLElement;
      const track = mover.parentElement as HTMLElement;
      const animation = mover.getAnimations()[0];
      if (!animation) return null;
      animation.pause();
      const trackRect = track.getBoundingClientRect();
      const start = Number(track.dataset['start'] ?? 0);
      const journey = Number(track.dataset['distance'] ?? 0);
      let maxProgress = Number.NEGATIVE_INFINITY;
      let maxOffset = Number.NEGATIVE_INFINITY;
      let outOfBounds = false;
      for (let time = 20; time <= 400; time += 20) {
        animation.currentTime = time;
        const progress = Number.parseFloat(
          getComputedStyle(mover).getPropertyValue('--solaris-lab-p'),
        );
        if (Number.isFinite(progress) && progress > maxProgress) {
          maxProgress = progress;
        }
        const rect = mover.getBoundingClientRect();
        const offset = rect.left - trackRect.left;
        if (offset > maxOffset) {
          maxOffset = offset;
        }
        if (
          rect.left < trackRect.left - 1 ||
          rect.right > trackRect.right + 1
        ) {
          outOfBounds = true;
        }
      }
      return {
        maxProgress,
        maxOffset,
        journey: { start, distance: journey },
        outOfBounds,
      };
    });
    expect(probe).not.toBeNull();
    expect(probe!.maxProgress).toBeGreaterThan(1);
    expect(probe!.maxOffset).toBeGreaterThan(
      probe!.journey.start + probe!.journey.distance + 2,
    );
    expect(probe!.outOfBounds).toBe(false);

    await custom.evaluate((el) => el.getAnimations()[0]?.play());
    await page.waitForFunction(() => {
      const target = document.querySelectorAll('.motion-lab__easing-mover')[4];
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const settled = await custom.evaluate((el) => {
      const moverRect = el.getBoundingClientRect();
      const trackRect = el.parentElement?.getBoundingClientRect();
      return moverRect.left - (trackRect?.left ?? 0);
    });
    expect(settled).toBeCloseTo(
      probe!.journey.start + probe!.journey.distance,
      0,
    );
  });

  test('adjusts duration through the slider and inspector', async ({
    page,
  }) => {
    const thumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    await expect(thumb).toBeFocused();
    for (let press = 0; press < 10; press += 1) {
      await page.keyboard.press('ArrowRight');
    }

    await expect(
      page.locator('output[for="motion-lab-duration-slider"]'),
    ).toContainText('600');
    await expect(page.getByTestId('motion-inspector-state')).toContainText(
      '600 ms · 1×',
    );

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    const duration = await mover.evaluate(
      (el) => el.getAnimations()[0]?.effect?.getTiming?.()?.duration ?? null,
    );
    expect(duration).toBe(600);
  });

  test('opens, closes, and reopens the presence popover', async ({ page }) => {
    await openMode(page, 'presence');
    const trigger = page.getByTestId('presence-popover-trigger');
    const panel = page.getByTestId('presence-popover-panel');

    await trigger.click();
    await expect(panel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();

    // Exception: test-only — reopen during close restores the panel instead of leaving a broken closed state.
    await trigger.click();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });

  test('expands presence details and reports the open state', async ({
    page,
  }) => {
    await openMode(page, 'presence');
    await page
      .locator(
        '.motion-lab__stage[data-mode="presence"] .motion-lab__subnav button',
      )
      .nth(1)
      .click();
    const expand = page.getByTestId('presence-expand');
    await expect(expand).toBeVisible();
    await expand.getByRole('button').first().click();
    await expect(expand.locator('[aria-expanded="true"]')).toBeAttached();
    await expect(page.locator('.motion-lab__status')).toBeVisible();
  });

  test('toggles the spatial grid and grows the leading tile', async ({
    page,
  }) => {
    await openMode(page, 'spatial');
    const grid = page.getByTestId('spatial-grid');
    const tile = grid.locator('article').first();
    const before = await tile.evaluate(
      (el) => el.getBoundingClientRect().width,
    );
    expect(before).toBeGreaterThan(0);

    await page.getByTestId('play-motion').click();
    await expect(grid).toHaveAttribute('data-expanded', 'true');
    await expect
      .poll(async () => tile.evaluate((el) => el.getBoundingClientRect().width))
      .toBeGreaterThan(before + 5);

    await page.getByTestId('play-motion').click();
    await expect(grid).not.toHaveAttribute('data-expanded', 'true');
    await expect
      .poll(async () => tile.evaluate((el) => el.getBoundingClientRect().width))
      .toBeLessThanOrEqual(before + 2);
  });

  test('preserves 12px card spacing through resize, interruption and reset', async ({
    page,
  }) => {
    await openMode(page, 'spatial');
    const grid = page.getByTestId('spatial-grid');
    const gaps = (): Promise<number[]> =>
      grid.locator('article').evaluateAll((cards) => {
        const rects = cards.map((card) => card.getBoundingClientRect());
        return [
          rects[1].left - (rects[0].left + rects[0].width),
          rects[2].left - (rects[1].left + rects[1].width),
        ];
      });
    const widths = (): Promise<number[]> =>
      grid
        .locator('article')
        .evaluateAll((cards) =>
          cards.map((card) => card.getBoundingClientRect().width),
        );
    const tops = (): Promise<number[]> =>
      page.evaluate(() => {
        const target = document.querySelector('[data-testid="spatial-grid"]');
        const stage = document.querySelector(
          '.motion-lab__stage[data-mode="spatial"]',
        );
        const origin = stage?.getBoundingClientRect().top ?? 0;
        return Array.from(target?.querySelectorAll('article') ?? []).map(
          (card) => card.getBoundingClientRect().top - origin,
        );
      });

    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    for (const gap of await gaps()) {
      expect(gap).toBeCloseTo(12, 0);
    }
    const uniformTops = await tops();
    const uniformW0 = (await widths())[0];
    await expect
      .poll(async () =>
        grid.evaluate((el) => getComputedStyle(el).transitionDuration),
      )
      .toBe('0.32s');

    await page.getByTestId('play-motion').click();
    await expect(grid).toHaveAttribute('data-expanded', 'true');
    await page.waitForTimeout(150);
    for (const gap of await gaps()) {
      expect(gap).toBeGreaterThanOrEqual(11.5);
    }
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }

    // Exception: test-only — second toggle mid-flight redirects from current visual geometry.
    await page.getByTestId('play-motion').click();
    await expect(grid).not.toHaveAttribute('data-expanded', 'true');
    await page.waitForTimeout(150);
    for (const gap of await gaps()) {
      expect(gap).toBeGreaterThanOrEqual(11.5);
    }
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    for (const gap of await gaps()) {
      expect(gap).toBeCloseTo(12, 0);
    }

    await page.getByTestId('play-motion').click();
    await expect(grid).toHaveAttribute('data-expanded', 'true');
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    const settled = await widths();
    expect(settled[0]).toBeGreaterThan(settled[1] + 100);
    const expandedW0 = settled[0];
    for (const gap of await gaps()) {
      expect(gap).toBeCloseTo(12, 0);
    }
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }

    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '0.25×' })
      .click();
    await expect
      .poll(async () =>
        grid.evaluate((el) => getComputedStyle(el).transitionDuration),
      )
      .toBe('1.28s');

    // Exception: test-only — deterministic WAAPI sample at the 25% time mark of the 1280ms return leg.
    await page.getByTestId('play-motion').click();
    await expect(grid).not.toHaveAttribute('data-expanded', 'true');
    const midpoint = await grid.evaluate(
      (el) =>
        new Promise<{
          gaps: number[];
          widths: number[];
        } | null>((resolve) => {
          const started = performance.now();
          const tick = (): void => {
            const running = el.getAnimations()[0];
            const current = Number(running?.currentTime ?? Number.NaN);
            if (
              running &&
              Number.isFinite(current) &&
              current >= 200 &&
              current < 1100
            ) {
              running.pause();
              running.currentTime = 320;
              const rects = Array.from(el.querySelectorAll('article')).map(
                (card) => card.getBoundingClientRect(),
              );
              const sampled = {
                gaps: [
                  rects[1].left - (rects[0].left + rects[0].width),
                  rects[2].left - (rects[1].left + rects[1].width),
                ],
                widths: rects.map((rect) => rect.width),
              };
              running.play();
              resolve(sampled);
              return;
            }
            if (performance.now() - started > 8000) {
              resolve(null);
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    expect(midpoint).not.toBeNull();
    for (const gap of midpoint?.gaps ?? []) {
      expect(gap).toBeGreaterThanOrEqual(11.5);
    }
    expect(midpoint?.widths[0] ?? 0).toBeGreaterThan(uniformW0);
    expect(midpoint?.widths[0] ?? Number.POSITIVE_INFINITY).toBeLessThan(
      expandedW0,
    );
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);

    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '1×', exact: true })
      .click();
    await expect
      .poll(async () =>
        grid.evaluate((el) => getComputedStyle(el).transitionDuration),
      )
      .toBe('0.32s');

    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }

    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '1×', exact: true })
      .click();
    await expect
      .poll(async () =>
        grid.evaluate((el) => getComputedStyle(el).transitionDuration),
      )
      .toBe('0.32s');

    await page.getByTestId('reset-motion').click();
    await expect(grid).not.toHaveAttribute('data-expanded', 'true');
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    for (const gap of await gaps()) {
      expect(gap).toBeCloseTo(12, 0);
    }
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }

    await page
      .getByTestId('reduced-toggle')
      .locator('.solaris-switch__track')
      .click();
    await page.getByTestId('play-motion').click();
    await expect(grid).toHaveAttribute('data-expanded', 'true');
    expect(await grid.evaluate((el) => el.getAnimations().length)).toBe(0);
    for (const gap of await gaps()) {
      expect(gap).toBeCloseTo(12, 0);
    }
    for (const top of await tops()) {
      expect(top).toBeCloseTo(uniformTops[0], 0);
    }
    await page
      .getByTestId('reduced-toggle')
      .locator('.solaris-switch__track')
      .click();
  });

  test('keeps spatial cards vertically stable on narrow viewports', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openMode(page, 'spatial');
    const grid = page.getByTestId('spatial-grid');
    const frame = (): Promise<{ gaps: number[]; tops: number[] }> =>
      page.evaluate(() => {
        const target = document.querySelector('[data-testid="spatial-grid"]');
        const stage = document.querySelector(
          '.motion-lab__stage[data-mode="spatial"]',
        );
        const origin = stage?.getBoundingClientRect().top ?? 0;
        const rects = Array.from(target?.querySelectorAll('article') ?? []).map(
          (card) => card.getBoundingClientRect(),
        );
        return {
          gaps: [
            rects[1].left - (rects[0].left + rects[0].width),
            rects[2].left - (rects[1].left + rects[1].width),
          ],
          tops: rects.map((rect) => rect.top - origin),
        };
      });
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    const before = await frame();
    for (const gap of before.gaps) {
      expect(gap).toBeCloseTo(12, 0);
    }
    await page.getByTestId('play-motion').click();
    await expect(grid).toHaveAttribute('data-expanded', 'true');
    await page.waitForTimeout(150);
    const mid = await frame();
    for (const gap of mid.gaps) {
      expect(gap).toBeGreaterThanOrEqual(11.5);
    }
    for (const top of mid.tops) {
      expect(top).toBeCloseTo(before.tops[0], 0);
    }
    await expect
      .poll(async () => grid.evaluate((el) => el.getAnimations().length))
      .toBe(0);
    const after = await frame();
    for (const gap of after.gaps) {
      expect(gap).toBeCloseTo(12, 0);
    }
    for (const top of after.tops) {
      expect(top).toBeCloseTo(before.tops[0], 0);
    }
    const geometry = await page.evaluate(() => ({
      viewport: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));
    expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewport + 1);

    // Exception: test-only — dark is a document attribute here; geometry must match the light pass.
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    const dark = await frame();
    for (const gap of dark.gaps) {
      expect(gap).toBeCloseTo(12, 0);
    }
    for (const top of dark.tops) {
      expect(top).toBeCloseTo(before.tops[0], 0);
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
    });
  });

  test('staggers items with the configured step delay', async ({ page }) => {
    await openMode(page, 'spatial');
    await page
      .locator(
        '.motion-lab__stage[data-mode="spatial"] .motion-lab__subnav button',
      )
      .nth(1)
      .click();
    await expect(page.getByTestId('stagger-grid')).toBeVisible();

    await page
      .locator('.motion-lab__inspector .motion-lab__preset-grid')
      .getByRole('button', { name: '80 ms' })
      .click();
    await page.getByTestId('play-motion').click();

    const first = page.locator('.motion-lab__stagger-item').first();
    const last = page.locator('.motion-lab__stagger-item').nth(5);
    await expect
      .poll(async () => first.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    const firstDelay = await first.evaluate(
      (el) => el.getAnimations()[0]?.effect?.getTiming?.()?.delay ?? null,
    );
    const lastDelay = await last.evaluate(
      (el) => el.getAnimations()[0]?.effect?.getTiming?.()?.delay ?? null,
    );
    expect(firstDelay).toBe(0);
    expect(lastDelay).toBe(400);
    expect(Number(lastDelay)).toBeGreaterThan(Number(firstDelay));
  });

  test('replays the orbital rotation mid-flight without unmounting', async ({
    page,
  }) => {
    await openMode(page, 'brand');
    const symbol = page.getByTestId('orbital-symbol');
    await page
      .locator('.motion-lab__inspector .motion-lab__preset-grid')
      .getByRole('button', { name: '160 px' })
      .click();
    await expect(symbol).toHaveCSS('width', '160px');

    const arcs = page.locator('.motion-lab__orbital-arcs');
    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => arcs.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);

    // Exception: test-only — mid-flight replay retargets the same node instead of remounting it.
    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => arcs.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    await expect(symbol).toBeAttached();
    await expect(symbol).toBeVisible();
    expect(await page.locator('.motion-lab__orbital-arcs').count()).toBe(1);

    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__orbital-arcs');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const rotation = await arcs.evaluate(
      (el) => (el as SVGGElement).style.transform,
    );
    const degrees = Number(
      rotation.match(/rotate\((-?\d+(?:\.\d+)?)deg\)/)?.[1],
    );
    expect(degrees).toBeGreaterThanOrEqual(180);
  });

  test('chains settled orbital replays monotonically past 360 degrees', async ({
    page,
  }) => {
    await openMode(page, 'brand');
    const arcs = page.locator('.motion-lab__orbital-arcs');
    for (let replay = 0; replay < 3; replay++) {
      await page.getByTestId('play-motion').click();
      await page.waitForFunction(() => {
        const target = document.querySelector('.motion-lab__orbital-arcs');
        const running = target?.getAnimations() ?? [];
        return (
          running.length > 0 &&
          running.every((animation) => animation.playState === 'finished')
        );
      });
    }
    expect(await page.locator('.motion-lab__orbital-arcs').count()).toBe(1);
    const rotation = await arcs.evaluate(
      (el) => (el as SVGGElement).style.transform,
    );
    const degrees = Number(
      rotation.match(/rotate\((-?\d+(?:\.\d+)?)deg\)/)?.[1],
    );
    expect(degrees).toBeGreaterThanOrEqual(540);
  });

  test('plays profile entrances to their final states', async ({ page }) => {
    await openMode(page, 'profiles');
    await page.getByTestId('play-motion').click();
    const item = page
      .locator(
        '.motion-lab__profile-card[data-profile="standard"] .motion-lab__profile-item',
      )
      .first();
    await expect
      .poll(async () => item.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    await page.waitForFunction(() => {
      const target = document.querySelector(
        '.motion-lab__profile-card[data-profile="standard"] .motion-lab__profile-item',
      );
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    await expect(item).toHaveCSS('opacity', '1');
  });

  test('freezes lab animations under the reduced-motion toggle', async ({
    page,
  }) => {
    const root = page.getByTestId('lab-root');
    await page
      .getByTestId('reduced-toggle')
      .locator('.solaris-switch__track')
      .click();
    await expect(root).toHaveAttribute('data-reduced-motion', 'true');

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    expect(await mover.evaluate((el) => el.getAnimations().length)).toBe(0);

    await page
      .getByTestId('reduced-toggle')
      .locator('.solaris-switch__track')
      .click();
    await expect(root).not.toHaveAttribute('data-reduced-motion', /.+/);
  });

  test('reports production tokens in the motion inspector', async ({
    page,
  }) => {
    await expect(page.getByTestId('motion-inspector-technical')).toContainText(
      '--solaris-motion-easing-fluid',
    );
    await openMode(page, 'brand');
    await expect(page.getByTestId('motion-inspector-technical')).toContainText(
      '--solaris-motion-duration-expressive',
    );
  });

  test('scrubs the timeline and pauses the running study', async ({ page }) => {
    const thumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    await page.keyboard.press('End');
    await expect(
      page.locator('output[for="motion-lab-duration-slider"]'),
    ).toContainText('800');
    // Exception: test-only — quarter speed keeps the pause control observable under suite load.
    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '0.25×' })
      .click();

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    await expect(page.getByTestId('pause-motion')).toBeVisible();
    await page.getByTestId('pause-motion').click();
    await expect(page.getByTestId('pause-motion')).toBeHidden();
    await expect(page.locator('.motion-lab__status')).toContainText('Paused');

    const scrub = page.getByTestId('timeline-scrub');
    const scrubThumb = scrub.locator('[role="slider"]');
    await scrubThumb.scrollIntoViewIfNeeded();
    await scrubThumb.focus();
    await page.keyboard.press('Home');
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '0 / 800 ms',
    );
    await page.keyboard.press('End');
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '800 / 800 ms',
    );
    // Exception: test-only — track click at half width seeks the midpoint (400/800); keyboard covers exact ends.
    const track = scrub.locator('.solaris-slider__track');
    const trackBox = await track.boundingBox();
    expect(trackBox).not.toBeNull();
    await page.mouse.click(
      trackBox!.x + trackBox!.width * 0.5,
      trackBox!.y + trackBox!.height / 2,
    );
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '400 / 800 ms',
    );
    const progress = await mover.evaluate((el) =>
      Number.parseFloat(
        getComputedStyle(el).getPropertyValue('--solaris-lab-p'),
      ),
    );
    expect(progress).toBeGreaterThan(0.3);
    expect(progress).toBeLessThan(0.95);
  });

  test('renders the stagger multitrack with delay offsets', async ({
    page,
  }) => {
    await openMode(page, 'spatial');
    await page
      .locator(
        '.motion-lab__stage[data-mode="spatial"] .motion-lab__subnav button',
      )
      .nth(1)
      .click();
    const multitrack = page.getByTestId('timeline-multitrack');
    await expect(multitrack).toBeVisible();
    await expect(multitrack.locator('.motion-lab__time-row')).toHaveCount(6);
    await page.getByTestId('play-motion').click();
    const first = page.locator('.motion-lab__stagger-item').first();
    await expect
      .poll(async () => first.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
  });

  test('applies and restores a lab override without touching production', async ({
    page,
  }) => {
    await page.getByTestId('override-target').getByRole('combobox').click();
    await page.getByRole('option').nth(4).click();
    await page.getByTestId('override-apply').click();
    await expect(page.getByTestId('override-status')).toContainText(
      'Override staged',
    );
    await expect(page.getByTestId('override-restore')).toBeVisible();
    await page.getByTestId('override-restore').click();
    await expect(page.getByTestId('override-restore')).toBeHidden();
  });

  test('exports production tokens and experimental values', async ({
    page,
  }) => {
    await page.getByTestId('export-production').click();
    await expect(page.getByTestId('implementation-reference')).toContainText(
      'var(--solaris-motion',
    );
    await page.getByTestId('export-experimental').click();
    await expect(page.getByTestId('implementation-reference')).toContainText(
      '400ms',
    );
  });

  test('lists six orbital sizes with the approved extremes', async ({
    page,
  }) => {
    await openMode(page, 'brand');
    const inspector = page.locator(
      '.motion-lab__inspector .motion-lab__preset-grid',
    );
    await expect(inspector.getByRole('button')).toHaveCount(6);
    await expect(
      inspector.getByRole('button', { name: '16 px' }),
    ).toBeVisible();
    await expect(
      inspector.getByRole('button', { name: '160 px' }),
    ).toBeVisible();
  });

  for (const width of [390, 768, 1280, 1920]) {
    test(`contains the lab at ${width}px without horizontal clipping`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      const geometry = await page.evaluate(() => ({
        viewport: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      }));
      expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewport + 1);
    });
  }

  test('contains the lab at 320px without horizontal clipping', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const geometry = await page.evaluate(() => {
      const testIds = [
        'lab-root',
        'study-tabs',
        'play-motion',
        'playback-speed',
        'motion-inspector',
        'reduced-toggle',
      ];
      return {
        viewport: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        controls: testIds.map((testId) => {
          const element = document.querySelector(`[data-testid="${testId}"]`);
          const rect = element?.getBoundingClientRect();
          return {
            testId,
            left: rect?.left ?? -1,
            right: rect?.right ?? Number.POSITIVE_INFINITY,
          };
        }),
      };
    });
    expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewport);
    for (const control of geometry.controls) {
      expect(control.left, control.testId).toBeGreaterThanOrEqual(-1);
      expect(control.right, control.testId).toBeLessThanOrEqual(
        geometry.viewport + 1,
      );
    }
  });

  test('resumes after pause and settles at the total', async ({ page }) => {
    const thumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    await page.keyboard.press('End');
    await expect(
      page.locator('output[for="motion-lab-duration-slider"]'),
    ).toContainText('800');
    // Exception: test-only — quarter speed stretches the window so resume is observable under suite load.
    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '0.25×' })
      .click();

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    await expect(page.getByTestId('pause-motion')).toBeVisible();
    await page.getByTestId('pause-motion').click();
    await expect(page.getByTestId('pause-motion')).toBeHidden();
    await expect(page.locator('.motion-lab__status')).toContainText('Paused');

    await page.getByTestId('play-motion').click();
    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.some((animation) => animation.playState === 'running')
      );
    });
    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '800 / 800 ms',
    );
    await expect(page.locator('.motion-lab__status')).toContainText('Settled');
  });

  test('represents undershoot below the origin inside the lane', async ({
    page,
  }) => {
    await page
      .locator('.motion-lab__coordinate-grid solaris-form-field')
      .nth(0)
      .locator('input')
      .fill('0.5');
    await page
      .locator('.motion-lab__coordinate-grid solaris-form-field')
      .nth(1)
      .locator('input')
      .fill('-0.25');
    const custom = page.locator('.motion-lab__easing-mover').nth(4);
    await expect
      .poll(async () => bezierNumbers(await custom.getAttribute('data-easing')))
      .toEqual([0.5, -0.25, 0.3, 1]);

    await page.getByTestId('play-motion').click();
    await expect
      .poll(async () => custom.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    // Exception: test-only — raw negative progress dips past the origin marker without leaving the lane.
    const probe = await page.evaluate(() => {
      const mover = document.querySelectorAll(
        '.motion-lab__easing-mover',
      )[4] as HTMLElement;
      const track = mover.parentElement as HTMLElement;
      const animation = mover.getAnimations()[0];
      if (!animation) return null;
      animation.pause();
      const trackRect = track.getBoundingClientRect();
      const start = Number(track.dataset['start'] ?? 0);
      const journey = Number(track.dataset['distance'] ?? 0);
      let minOffset = Number.POSITIVE_INFINITY;
      let outOfBounds = false;
      for (let time = 20; time <= 400; time += 20) {
        animation.currentTime = time;
        const rect = mover.getBoundingClientRect();
        const offset = rect.left - trackRect.left;
        if (offset < minOffset) {
          minOffset = offset;
        }
        if (
          rect.left < trackRect.left - 1 ||
          rect.right > trackRect.right + 1
        ) {
          outOfBounds = true;
        }
      }
      return {
        minOffset,
        journey: { start, distance: journey },
        outOfBounds,
      };
    });
    expect(probe).not.toBeNull();
    expect(probe!.minOffset).toBeLessThan(probe!.journey.start - 2);
    expect(probe!.outOfBounds).toBe(false);

    await custom.evaluate((el) => el.getAnimations()[0]?.play());
    await page.waitForFunction(() => {
      const target = document.querySelectorAll('.motion-lab__easing-mover')[4];
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const settled = await custom.evaluate((el) => {
      const moverRect = el.getBoundingClientRect();
      const trackRect = el.parentElement?.getBoundingClientRect();
      return moverRect.left - (trackRect?.left ?? 0);
    });
    expect(settled).toBeCloseTo(
      probe!.journey.start + probe!.journey.distance,
      0,
    );
  });

  test('keeps overrides isolated per study with restore to production', async ({
    page,
  }) => {
    const durationThumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await durationThumb.scrollIntoViewIfNeeded();
    await durationThumb.focus();
    for (let press = 0; press < 10; press += 1) {
      await page.keyboard.press('ArrowRight');
    }
    await expect(
      page.locator('output[for="motion-lab-duration-slider"]'),
    ).toContainText('600');
    await page.getByTestId('override-target').getByRole('combobox').click();
    await page.getByRole('option').nth(4).click();
    await page.getByTestId('override-apply').click();
    await expect(page.getByTestId('override-status')).toContainText(
      'Override staged',
    );

    await openMode(page, 'spatial');
    await expect
      .poll(async () =>
        page
          .getByTestId('spatial-grid')
          .evaluate((el) => getComputedStyle(el).transitionDuration),
      )
      .toBe('0.6s');
    await expect(
      page
        .getByTestId('motion-inspector-state')
        .locator('[data-kind="override"]', { hasText: '600 ms' }),
    ).toBeAttached();

    await openMode(page, 'brand');
    await expect(page.getByTestId('motion-inspector')).not.toContainText('600');

    await openMode(page, 'easing');
    await page.getByTestId('override-restore').click();
    await expect(page.getByTestId('override-restore')).toBeHidden();
    await openMode(page, 'spatial');
    await expect(
      page
        .getByTestId('motion-inspector-state')
        .locator('[data-kind="override"]'),
    ).not.toContainText('600 ms');
    await expect(page.getByTestId('motion-inspector-technical')).toContainText(
      '--solaris-motion-duration-spatial',
    );
  });

  test('converges OS reduced motion to the toggle end state mid-flight', async ({
    page,
  }) => {
    const thumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    await page.keyboard.press('End');

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '800 / 800 ms',
    );
    expect(await mover.evaluate((el) => el.getAnimations().length)).toBe(0);
    await expect(
      page.getByTestId('timeline-scrub').locator('[role="slider"]'),
    ).toBeDisabled();
    await expect(page.locator('.motion-lab__status')).toContainText('Reduced');
  });

  test('recomputes journey geometry at slider extremes', async ({ page }) => {
    const thumb = page
      .locator('[data-testid="journey-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    const initial = await page
      .locator('.motion-lab__easing-mover')
      .first()
      .evaluate((el) => ({
        start: Number((el.parentElement as HTMLElement).dataset['start'] ?? 0),
        distance: Number(
          (el.parentElement as HTMLElement).dataset['distance'] ?? 0,
        ),
      }));
    expect(initial.distance).toBeGreaterThan(0);

    await page.keyboard.press('Home');
    await expect
      .poll(async () =>
        page
          .locator('.motion-lab__easing-mover')
          .first()
          .evaluate((el) =>
            Number((el.parentElement as HTMLElement).dataset['distance'] ?? 0),
          ),
      )
      .toBeLessThan(initial.distance * 0.5);
    const narrow = await page
      .locator('.motion-lab__easing-mover')
      .first()
      .evaluate((el) => ({
        start: Number((el.parentElement as HTMLElement).dataset['start'] ?? 0),
        distance: Number(
          (el.parentElement as HTMLElement).dataset['distance'] ?? 0,
        ),
      }));
    await page.getByTestId('play-motion').click();
    const narrowMover = page.locator('.motion-lab__easing-mover').first();
    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const narrowSettled = await narrowMover.evaluate((el) => {
      const moverRect = el.getBoundingClientRect();
      const trackRect = el.parentElement?.getBoundingClientRect();
      return moverRect.left - (trackRect?.left ?? 0);
    });
    expect(narrowSettled).toBeCloseTo(narrow.start + narrow.distance, 0);

    await page.getByTestId('reset-motion').click();
    await thumb.focus();
    await expect(thumb).toBeFocused();
    await page.keyboard.press('End');
    await expect
      .poll(async () =>
        page
          .locator('.motion-lab__easing-mover')
          .first()
          .evaluate((el) =>
            Number((el.parentElement as HTMLElement).dataset['distance'] ?? 0),
          ),
      )
      .toBeCloseTo(initial.distance, 0);
    await page.getByTestId('play-motion').click();
    await page.waitForFunction(() => {
      const target = document.querySelector('.motion-lab__easing-mover');
      const running = target?.getAnimations() ?? [];
      return (
        running.length > 0 &&
        running.every((animation) => animation.playState === 'finished')
      );
    });
    const wideSettled = await narrowMover.evaluate((el) => {
      const moverRect = el.getBoundingClientRect();
      const trackRect = el.parentElement?.getBoundingClientRect();
      return moverRect.left - (trackRect?.left ?? 0);
    });
    expect(wideSettled).toBeCloseTo(initial.start + initial.distance, 0);
  });

  test('tracks temporal progress against the running animation', async ({
    page,
  }) => {
    const thumb = page
      .locator('[data-testid="duration-slider"] [role="slider"]')
      .first();
    await thumb.scrollIntoViewIfNeeded();
    await thumb.focus();
    await page.keyboard.press('End');

    // Exception: test-only — quarter speed stretches the window so progress sampling survives suite load.
    await page
      .getByTestId('playback-speed')
      .getByRole('radio', { name: '0.25×' })
      .click();

    await page.getByTestId('play-motion').click();
    const mover = page.locator('.motion-lab__easing-mover').first();
    await expect
      .poll(async () => mover.evaluate((el) => el.getAnimations().length), {
        timeout: 5000,
      })
      .toBeGreaterThan(0);
    const elapsedMs = async (): Promise<number> =>
      Number(
        (await page.getByTestId('timeline-elapsed').textContent())
          ?.split('/')[0]
          ?.trim()
          .replace('ms', '') ?? Number.NaN,
      );
    const first = await elapsedMs();
    await expect.poll(elapsedMs, { timeout: 5000 }).toBeGreaterThan(first);
    await page.getByTestId('pause-motion').click();
    const frozen = await elapsedMs();
    const currentTime = await mover.evaluate(
      (el) => el.getAnimations()[0]?.currentTime ?? Number.NaN,
    );
    // Exception: test-only — both values are frozen by the pause above, so 150 ms absorbs read latency only.
    expect(Math.abs(Number(currentTime) - frozen)).toBeLessThan(150);
  });

  test('seeks exact positions and reverses without stuck end-states', async ({
    page,
  }) => {
    const mover = page.locator('.motion-lab__easing-mover').first();
    const geometry = await mover.evaluate((el) => ({
      start: Number((el.parentElement as HTMLElement).dataset['start'] ?? 0),
      distance: Number(
        (el.parentElement as HTMLElement).dataset['distance'] ?? 0,
      ),
    }));
    const scrub = page.getByTestId('timeline-scrub');
    const scrubThumb = scrub.locator('[role="slider"]');
    await scrubThumb.scrollIntoViewIfNeeded();
    // Exception: test-only — slider is keyboard/pointer-driven without native input; Home/End cover ends.
    const seekHome = async (): Promise<void> => {
      await scrubThumb.focus();
      await page.keyboard.press('Home');
    };
    const seekEnd = async (): Promise<void> => {
      await scrubThumb.focus();
      await page.keyboard.press('End');
    };
    const seekMiddle = async (): Promise<void> => {
      const trackBox = await scrub
        .locator('.solaris-slider__track')
        .boundingBox();
      expect(trackBox).not.toBeNull();
      await page.mouse.click(
        trackBox!.x + trackBox!.width * 0.5,
        trackBox!.y + trackBox!.height / 2,
      );
    };
    const offset = (): Promise<number> =>
      mover.evaluate((el) => {
        const moverRect = el.getBoundingClientRect();
        const trackRect = el.parentElement?.getBoundingClientRect();
        return moverRect.left - (trackRect?.left ?? 0);
      });
    const progress = (): Promise<number> =>
      mover.evaluate((el) =>
        Number.parseFloat(
          getComputedStyle(el).getPropertyValue('--solaris-lab-p'),
        ),
      );

    await seekHome();
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '0 / 400 ms',
    );
    expect(await offset()).toBeCloseTo(geometry.start, 0);
    expect(await progress()).toBe(0);

    await seekMiddle();
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '200 / 400 ms',
    );
    await expect(page.locator('.motion-lab__status')).toContainText('Paused');
    const mid = await progress();
    expect(await offset()).toBeCloseTo(
      geometry.start + mid * geometry.distance,
      0,
    );

    await seekEnd();
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '400 / 400 ms',
    );
    await seekMiddle();
    await scrubThumb.focus();
    for (let nudge = 0; nudge < 5; nudge += 1) {
      await page.keyboard.press('ArrowLeft');
    }
    await expect(page.getByTestId('timeline-elapsed')).toContainText(
      '195 / 400 ms',
    );
    const back = await progress();
    expect(back).toBeGreaterThan(0);
    expect(back).toBeLessThan(mid);
    expect(await offset()).toBeCloseTo(
      geometry.start + back * geometry.distance,
      0,
    );
  });
});
