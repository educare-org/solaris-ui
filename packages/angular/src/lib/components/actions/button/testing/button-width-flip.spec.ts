import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component } from '@angular/core';

import { SolarisButtonDirective } from '../directives/button.directive';

type ResizeCallback = () => void;

type MutationInit = {
  childList?: boolean;
  characterData?: boolean;
  subtree?: boolean;
};

class MockResizeObserver {
  static instances: MockResizeObserver[] = [];

  constructor(private readonly callback: ResizeCallback) {
    MockResizeObserver.instances.push(this);
  }

  observe(): void {
    // Exception: no-empty-function — mock requires the observer interface; observation is manual via trigger().
  }

  unobserve(): void {
    // Exception: no-empty-function — mock requires the observer interface; nothing to release.
  }

  disconnect(): void {
    // Exception: no-empty-function — mock requires the observer interface; nothing to release.
  }

  trigger(): void {
    this.callback();
  }
}

class RecordingMutationObserver extends globalThis.MutationObserver {
  static observed: MutationInit[] = [];

  override observe(target: Node, init: MutationInit): void {
    RecordingMutationObserver.observed.push(init);
    super.observe(target, init);
  }
}

describe('SolarisButton width FLIP', () => {
  let currentWidth = 80;
  let animateSpy: ReturnType<typeof vi.fn>;

  @Component({
    standalone: true,
    imports: [SolarisButtonDirective],
    template: `<button solaris-button>Save</button>`,
  })
  class TestHost {}

  @Component({
    standalone: true,
    imports: [SolarisButtonDirective],
    template: `<button solaris-button [fullWidth]="true">Save</button>`,
  })
  class FullWidthHost {}

  const flushMutations = () => new Promise((resolve) => setTimeout(resolve, 0));

  function createButton(host: object): HTMLElement {
    const el = host as HTMLElement;
    vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          width: currentWidth,
          height: 40,
          top: 0,
          left: 0,
          right: currentWidth,
          bottom: 40,
          x: 0,
          y: 0,
        }) as DOMRect,
    );
    animateSpy = vi.fn().mockReturnValue({
      onfinish: null,
      oncancel: null,
      cancel: vi.fn(),
    });
    el.animate = animateSpy as unknown as HTMLElement['animate'];
    return el;
  }

  function lastObserver(): MockResizeObserver {
    const instances = MockResizeObserver.instances;
    expect(instances.length).toBeGreaterThan(0);
    return instances[instances.length - 1];
  }

  beforeEach(() => {
    MockResizeObserver.instances = [];
    RecordingMutationObserver.observed = [];
    currentWidth = 80;
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    vi.stubGlobal('MutationObserver', RecordingMutationObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  function createFixture<T>(type: new () => T): {
    fixture: ComponentFixture<T>;
    el: HTMLElement;
  } {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(type);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector(
      '[solaris-button]',
    ) as HTMLElement;
    return { fixture, el: createButton(el) };
  }

  it('animates content-driven width growth with WAAPI', async () => {
    const { el } = createFixture(TestHost);
    lastObserver().trigger();

    el.textContent = 'Save changes';
    currentWidth = 140;
    await flushMutations();
    lastObserver().trigger();

    expect(animateSpy).toHaveBeenCalledTimes(1);
    expect(animateSpy).toHaveBeenCalledWith(
      [{ width: '80px' }, { width: '140px' }],
      { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    );
  });

  it('ignores container-driven width changes without content mutation', async () => {
    const { el } = createFixture(TestHost);
    void el;

    currentWidth = 200;
    lastObserver().trigger();
    await flushMutations();

    expect(animateSpy).not.toHaveBeenCalled();
  });

  it('skips the mount animation even with initial content projection', async () => {
    const { el } = createFixture(TestHost);

    el.textContent = 'Save changes';
    currentWidth = 140;
    await flushMutations();
    lastObserver().trigger();

    expect(animateSpy).not.toHaveBeenCalled();

    el.textContent = 'Save changes now';
    currentWidth = 180;
    await flushMutations();
    lastObserver().trigger();

    expect(animateSpy).toHaveBeenCalledTimes(1);
  });

  it('observes descendant text edits for content-driven width', () => {
    createFixture(TestHost);
    expect(RecordingMutationObserver.observed).toEqual([
      { childList: true, characterData: true, subtree: true },
    ]);
  });

  it('skips the animation for full-width buttons', async () => {
    const { el } = createFixture(FullWidthHost);

    el.textContent = 'Save changes';
    currentWidth = 140;
    await flushMutations();
    lastObserver().trigger();

    expect(animateSpy).not.toHaveBeenCalled();
  });

  it('skips the animation under reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { el } = createFixture(TestHost);

    el.textContent = 'Save changes';
    currentWidth = 140;
    await flushMutations();
    lastObserver().trigger();

    expect(animateSpy).not.toHaveBeenCalled();
  });

  describe('dynamic reduced-motion preference', () => {
    type ChangeListener = (event: { matches: boolean }) => void;

    function stubPreference(initial: boolean): Set<ChangeListener> {
      const listeners = new Set<ChangeListener>();
      vi.stubGlobal('matchMedia', () => ({
        matches: initial,
        addEventListener: (_type: string, listener: ChangeListener) => {
          listeners.add(listener);
        },
        removeEventListener: (_type: string, listener: ChangeListener) => {
          listeners.delete(listener);
        },
      }));
      return listeners;
    }

    async function startWidthAnimation(): Promise<{
      el: HTMLElement;
      animation: {
        oncancel: (() => void) | null;
        cancel: ReturnType<typeof vi.fn>;
      };
    }> {
      const { el } = createFixture(TestHost);
      lastObserver().trigger();

      el.textContent = 'Save changes';
      currentWidth = 140;
      await flushMutations();
      lastObserver().trigger();

      expect(animateSpy).toHaveBeenCalledTimes(1);
      return { el, animation: animateSpy.mock.results[0].value };
    }

    it('cancels the in-flight width animation when reduced motion flips on', async () => {
      const listeners = stubPreference(false);
      const { el, animation } = await startWidthAnimation();

      for (const listener of listeners) {
        listener({ matches: true });
      }
      expect(animation.cancel).toHaveBeenCalledTimes(1);

      animation.oncancel?.();
      expect(el.hasAttribute('data-width-animating')).toBe(false);
    });

    it('does not restart the animation when the preference flips back off', async () => {
      const listeners = stubPreference(false);
      const { animation } = await startWidthAnimation();

      for (const listener of listeners) {
        listener({ matches: true });
      }
      expect(animation.cancel).toHaveBeenCalledTimes(1);

      animateSpy.mockClear();
      for (const listener of listeners) {
        listener({ matches: false });
      }
      expect(animateSpy).not.toHaveBeenCalled();
    });

    it('releases the preference listener on destroy', async () => {
      const listeners = stubPreference(false);
      const { fixture } = createFixture(TestHost);
      expect(listeners.size).toBe(1);

      fixture.destroy();
      expect(listeners.size).toBe(0);
    });
  });
});
