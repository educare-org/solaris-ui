import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideSolarisIcons,
  provideSolarisTesting,
  SolarisTranslateService,
} from '@solaris-ui/angular';
import {
  SOLARIS_ICON_CALENDAR,
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_CHEVRON_DOWN,
  SOLARIS_ICON_DOWNLOAD,
  SOLARIS_ICON_FILE_TEXT,
  SOLARIS_ICON_FOLDER,
  SOLARIS_ICON_HEART,
  SOLARIS_ICON_HOME,
  SOLARIS_ICON_LOCK,
  SOLARIS_ICON_NOTIFICATION,
  SOLARIS_ICON_PLUS,
  SOLARIS_ICON_RIGHT_ARROW,
  SOLARIS_ICON_SEARCH,
  SOLARIS_ICON_SECURITY,
  SOLARIS_ICON_SETTINGS,
  SOLARIS_ICON_TRASH,
  SOLARIS_ICON_USER,
  SOLARIS_ICON_X,
} from '@educarehq/solaris-ui/icons';

const PILOT_CURRENT_ICONS = [
  SOLARIS_ICON_CALENDAR,
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_CHEVRON_DOWN,
  SOLARIS_ICON_DOWNLOAD,
  SOLARIS_ICON_FILE_TEXT,
  SOLARIS_ICON_FOLDER,
  SOLARIS_ICON_HEART,
  SOLARIS_ICON_HOME,
  SOLARIS_ICON_LOCK,
  SOLARIS_ICON_NOTIFICATION,
  SOLARIS_ICON_PLUS,
  SOLARIS_ICON_RIGHT_ARROW,
  SOLARIS_ICON_SEARCH,
  SOLARIS_ICON_SECURITY,
  SOLARIS_ICON_SETTINGS,
  SOLARIS_ICON_TRASH,
  SOLARIS_ICON_USER,
  SOLARIS_ICON_X,
];
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LAB_TRANSLATIONS } from '../../../translation';
import { CANDIDATE_SOURCES } from '../../icon-candidates';
import { IconCandidateCard } from '../icon-candidate-card';
import { IconographyStudy } from '../iconography-study';
import { ICONOGRAPHY_PREFERENCES_KEY } from '../../functions/icon-preferences';
import { candidateFileTree } from '../../functions/testing/candidate-fixtures';

describe('IconographyStudy', () => {
  let fixture: ComponentFixture<IconographyStudy>;
  let root: HTMLElement;

  function mockCandidateFiles(): void {
    const files = candidateFileTree(
      CANDIDATE_SOURCES.map((source) => source.id),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        const key = Object.keys(files).find((file) => url.endsWith(file));
        if (!key) return { ok: false, text: async () => '' };
        return { ok: true, text: async () => files[key] };
      }),
    );
  }

  async function createStudy(): Promise<void> {
    fixture = TestBed.createComponent(IconographyStudy);
    root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  function cards(): HTMLElement[] {
    return Array.from(root.querySelectorAll('app-icon-candidate-card'));
  }

  function cardFor(id: string): HTMLElement {
    const found = cards().find((card) =>
      card.querySelector('h4')?.textContent?.includes(id),
    );
    if (!found) throw new Error(`Missing card: ${id}`);
    return found;
  }

  function toolbarButton(label: string): HTMLButtonElement {
    const found = Array.from(
      root.querySelectorAll<HTMLButtonElement>('.icon-study__options button'),
    ).find((button) => button.textContent?.trim() === label);
    if (!found) throw new Error(`Missing toolbar button: ${label}`);
    return found;
  }

  beforeEach(async () => {
    localStorage.removeItem(ICONOGRAPHY_PREFERENCES_KEY);
    mockCandidateFiles();
    await TestBed.configureTestingModule({
      imports: [IconographyStudy],
      providers: [
        provideSolarisIcons({ icons: PILOT_CURRENT_ICONS }),
        provideSolarisTesting({
          theme: { density: 'compact' },
          translate: {
            locale: 'en-US',
            fallbackLocale: 'en-US',
            useBrowserLocale: false,
            persistKey: false,
            availableLocales: ['en-US', 'pt-BR', 'es-419'],
            translations: LAB_TRANSLATIONS,
          },
        }),
      ],
    }).compileComponents();
    await createStudy();
  });

  afterEach(() => {
    fixture.destroy();
    localStorage.removeItem(ICONOGRAPHY_PREFERENCES_KEY);
    vi.unstubAllGlobals();
  });

  it('renders one card per pilot concept with translated chrome', () => {
    expect(cards()).toHaveLength(18);
    expect(root.textContent).toContain('18 CONCEPTS');
    expect(root.textContent).not.toContain('design-lab.');
    expect(cardFor('search').textContent).toContain('Refined geometry');
    expect(cardFor('settings').textContent).toContain(
      'Original geometry preserved',
    );
    const ids = Array.from(root.querySelectorAll('[id]'), (node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('marks heart as an incorporated new concept with current art', () => {
    const heart = cardFor('heart');
    expect(heart.textContent).toContain('New concept');
    expect(heart.textContent).not.toContain('No current icon');
  });

  it('keeps line icons outline-only without faked variants', () => {
    const plus = cardFor('plus');
    const variants = plus.querySelectorAll('.candidate-card__variant');
    expect(
      Array.from(variants, (button) => button.textContent?.trim()),
    ).toEqual(['Outline', 'Enlarge']);
  });

  it('shows generated fallbacks honestly for check solid', () => {
    const check = cardFor('check');
    expect(check.textContent).toContain('Dedicated art');
    const variants = check.querySelectorAll('.candidate-card__variant');
    expect(variants).toHaveLength(2);
  });

  it('applies size and stroke experiments to every preview', () => {
    toolbarButton('32').click();
    fixture.detectChanges();
    toolbarButton('2.00').click();
    fixture.detectChanges();

    const previews = root.querySelectorAll(
      'app-icon-candidate-card app-icon-candidate-artwork svg',
    );
    expect(previews.length).toBeGreaterThan(0);
    for (const preview of Array.from(previews)) {
      expect(preview.getAttribute('width')).toBe('32');
    }
    expect(localStorage.getItem(ICONOGRAPHY_PREFERENCES_KEY)).toContain(
      '"size":32',
    );
  });

  it('renders duotone secondary layers with mono and bicolor paint', () => {
    const search = cardFor('search');
    const duotone = Array.from(
      search.querySelectorAll<HTMLButtonElement>('.candidate-card__variant'),
    ).find((button) => button.textContent?.trim() === 'Duotone');
    if (!duotone) throw new Error('Missing duotone variant');
    duotone.click();
    fixture.detectChanges();

    const secondary = search.querySelector(
      '.candidate-card__pane:last-child svg > g',
    );
    expect(secondary?.getAttribute('fill')).toBe('currentColor');
    expect(secondary?.getAttribute('fill-opacity')).toBe('0.2');

    const layers = search.querySelector('.candidate-card__pane:last-child svg');
    const firstTag = layers?.children[0]?.tagName.toLowerCase();
    expect(firstTag).toBe('g');

    toolbarButton('Two-color').click();
    fixture.detectChanges();
    expect(secondary?.getAttribute('fill')).toBe('#2956de');

    toolbarButton('30%').click();
    fixture.detectChanges();
    expect(secondary?.getAttribute('fill-opacity')).toBe('0.3');
  });

  it('restores persisted experiments without touching foundation storage', async () => {
    toolbarButton('48').click();
    fixture.detectChanges();
    expect(localStorage.getItem(ICONOGRAPHY_PREFERENCES_KEY)).toContain(
      '"size":48',
    );

    fixture.destroy();
    await createStudy();

    expect(
      root
        .querySelector('.icon-study__options button[aria-pressed="true"]')
        ?.textContent?.trim(),
    ).toBe('48');
  });

  it('shows every candidate in context at compact density', () => {
    expect(root.querySelector('.icon-ctx__field input')).not.toBeNull();
    expect(root.querySelectorAll('.icon-ctx__nav-item')).toHaveLength(4);
    expect(root.textContent).toContain('3 unread notifications');
  });

  it('translates the study chrome to pt-BR and es-419', () => {
    const translate = TestBed.inject(SolarisTranslateService);
    translate.setLocale('pt-BR');
    fixture.detectChanges();
    expect(root.textContent).toContain('18 CONCEITOS');
    expect(root.textContent).toContain('Geometria refinada');
    expect(root.textContent).not.toContain('design-lab.');

    translate.setLocale('es-419');
    fixture.detectChanges();
    expect(root.textContent).toContain('18 CONCEPTOS');
    expect(root.textContent).toContain('Geometría rediseñada');
    expect(root.textContent).not.toContain('design-lab.');
  });
});

describe('IconCandidateCard', () => {
  it('exposes a labelled card region per concept', async () => {
    const files = candidateFileTree(['search']);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        text: async () => files['icon-candidates/search/outline.svg'],
      })),
    );
    try {
      await TestBed.configureTestingModule({
        imports: [IconCandidateCard, IconographyStudy],
        providers: [
          provideSolarisIcons({ icons: PILOT_CURRENT_ICONS }),
          provideSolarisTesting({
            translate: {
              locale: 'en-US',
              fallbackLocale: 'en-US',
              useBrowserLocale: false,
              persistKey: false,
              availableLocales: ['en-US', 'pt-BR', 'es-419'],
              translations: LAB_TRANSLATIONS,
            },
          }),
        ],
      }).compileComponents();
      const study = TestBed.createComponent(IconographyStudy);
      study.detectChanges();
      await study.whenStable();
      await new Promise((resolve) => setTimeout(resolve, 0));
      study.detectChanges();
      const article = study.nativeElement.querySelector(
        'app-icon-candidate-card article',
      ) as HTMLElement;
      const heading = article.querySelector('h4');
      expect(article.getAttribute('aria-labelledby')).toBe(heading?.id);
      expect(heading?.textContent).toContain('search');
      study.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
