import { TestBed } from '@angular/core/testing';

import {
  renderConceptToLegacyDefinition,
  SolarisIconRegistryService,
} from '../service/solaris-icon-registry.service';
import type { SolarisIconDefinition } from '../model/solaris-icon-definition.interface';
import type { SolarisIconRenderConcept } from '../model/solaris-icon-render.types';
import { provideSolarisIcons } from '../provider/provide-solaris-icons';
import { provideSolarisIconSet } from '../provider/provide-solaris-icon-set';
import { SOLARIS_FULL_ICON_SET } from '@educarehq/solaris-ui/icons';
import { SOLARIS_ICON_CHECK } from '@educarehq/solaris-ui/icons';
import { SOLARIS_ICON_X } from '@educarehq/solaris-ui/icons';

describe('SolarisIconRegistryService', () => {
  it('should have built-in icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('check')).toBe(true);
    expect(service.hasIcon('x')).toBe(true);
    expect(service.hasIcon('chevron-down')).toBe(true);
    expect(service.hasIcon('chevron-right')).toBe(true);
    expect(service.hasIcon('info')).toBe(true);
    expect(service.hasIcon('warning')).toBe(true);
    expect(service.hasIcon('danger')).toBe(true);
    expect(service.hasIcon('success')).toBe(true);
    expect(service.hasIcon('command')).toBe(true);
    expect(service.hasIcon('log-in')).toBe(true);
    expect(service.hasIcon('log-out')).toBe(true);
    expect(service.hasIcon('share-2')).toBe(true);
  });

  it('should have the new built-in icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'rotate-ccw',
      'headphones',
      'headphones-off',
      'timer',
      'clock-arrow-right',
      'truck',
      'handshake',
      'route',
      'mouse-pointer-click',
      'rss',
      'upload',
      'minus',
      'caret-up',
      'caret-down',
      'caret-left',
      'caret-right',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have institutional domain icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'id-card',
      'badge',
      'city',
      'school',
      'balance',
      'signature',
      'neighborhood',
      'book-user',
      'hash',
      'list-ordered',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have people icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'user',
      'users',
      'user-group',
      'user-check',
      'user-gear',
      'user-star',
      'user-add',
      'user-delete',
      'user-remove',
      'user-circle',
      'user-square',
      'user-edit',
      'user-file',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have document icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'book',
      'squared-text',
      'notepad',
      'book-user',
      'file-text',
      'receipt',
      'notebook-pen',
      'notebook-text',
      'sticky-note',
      'clipboard',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have the new domain and data-viz icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'backpack',
      'blocks',
      'sparkles',
      'trophy',
      'square-plus',
      'table',
      'chart-spline',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have commerce icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'shopping-cart',
      'shopping-basket',
      'shopping-bag',
      'wallet',
      'square-stack',
      'globe-off',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have the cookie icon registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('cookie')).toBe(true);
    expect(service.getIcon('cookie')?.elements.length).toBe(9);
  });

  it('should have brand icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of ['google', 'microsoft', 'apple', 'android', 'github']) {
      expect(service.hasIcon(name)).toBe(true);
      const icon = service.getIcon(name);
      expect(icon?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should expose per-element fills on multicolor brand icons', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const google = service.getIcon('google');
    expect(google?.elements.some((el) => 'fill' in el && el.fill)).toBe(true);

    const microsoft = service.getIcon('microsoft');
    const rects = microsoft?.elements.filter((el) => el.type === 'rect');
    expect(rects?.length).toBe(4);
    expect(rects?.every((el) => el.type === 'rect' && el.fill)).toBe(true);
  });

  it('should have language icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of [
      'typescript',
      'javascript',
      'html',
      'scss',
      'json',
      'shell',
      'bash',
      'cli',
      'powershell',
      'java',
      'angular',
      'markdown',
    ]) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should have theme icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of ['sun', 'moon', 'monitor', 'contrast']) {
      expect(service.hasIcon(name)).toBe(true);
      expect(service.getIcon(name)?.elements.length).toBeGreaterThan(0);
    }
  });

  it('should return undefined for unregistered icons', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.getIcon('nonexistent')).toBeUndefined();
    expect(service.hasIcon('nonexistent')).toBe(false);
  });

  it('should retrieve a built-in icon definition', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const icon = service.getIcon('check');

    expect(icon).toBeDefined();
    expect(icon?.name).toBe('check');
    expect(icon?.viewBox).toBe('0 0 24 24');
    expect(icon?.elements.length).toBeGreaterThan(0);
  });

  it('should register additional icons via config', () => {
    const customIcon: SolarisIconDefinition = {
      name: 'custom-star',
      viewBox: '0 0 24 24',
      elements: [
        { type: 'path', d: 'M12 2l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z' },
      ],
    };

    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ extraIcons: [customIcon] })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('custom-star')).toBe(true);

    const retrieved = service.getIcon('custom-star');
    expect(retrieved).toBeDefined();
    expect(retrieved?.name).toBe('custom-star');
  });

  it('should register icons dynamically', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const dynamicIcon: SolarisIconDefinition = {
      name: 'dynamic',
      viewBox: '0 0 24 24',
      elements: [{ type: 'path', d: 'M0 0h24v24H0z' }],
    };

    service.registerIcon(dynamicIcon);
    expect(service.hasIcon('dynamic')).toBe(true);
  });

  it('should register multiple icons at once', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const icons: SolarisIconDefinition[] = [
      {
        name: 'a',
        viewBox: '0 0 24 24',
        elements: [{ type: 'path', d: 'M0 0h24v24H0z' }],
      },
      {
        name: 'b',
        viewBox: '0 0 24 24',
        elements: [{ type: 'path', d: 'M0 0h24v24H0z' }],
      },
    ];

    service.registerIcons(icons);
    expect(service.hasIcon('a')).toBe(true);
    expect(service.hasIcon('b')).toBe(true);
  });

  it('should not overwrite existing icons', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const original = service.getIcon('check');

    const overwrite: SolarisIconDefinition = {
      name: 'check',
      viewBox: '0 0 48 48',
      elements: [{ type: 'path', d: 'M0 0h48v48H0z' }],
    };

    service.registerIcon(overwrite);
    const retrieved = service.getIcon('check');
    expect(retrieved?.viewBox).toBe(original?.viewBox);
  });

  it('should have table sort icons registered by default', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    for (const name of ['sort', 'sort-asc', 'sort-desc']) {
      expect(service.hasIcon(name)).toBe(true);
      const icon = service.getIcon(name);
      expect(icon?.elements.length).toBeGreaterThan(0);
      expect(icon?.viewBox).toBe('0 0 24 24');
      expect(icon?.strokeWidth).toBe(1.8);
    }

    expect(service.getIcon('sort')?.elements.length).toBe(4);
    expect(service.getIcon('sort-asc')?.elements.length).toBe(2);
    expect(service.getIcon('sort-desc')?.elements.length).toBe(2);
  });

  it('should stay empty without provisioned definitions', () => {
    TestBed.configureTestingModule({});

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('check')).toBe(false);
    expect(service.hasIcon('x')).toBe(false);
    expect(service.getIcon('check')).toBeUndefined();
    expect(service.getRenderConcept('check')).toBeUndefined();
  });

  it('should reject extraIcons with invalid names', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIcons({
          extraIcons: [
            {
              name: 'evil<script>',
              viewBox: '0 0 24 24',
              elements: [{ type: 'path', d: 'M0 0h24v24H0z' }],
            },
          ],
        }),
      ],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('evil<script>')).toBe(false);
  });

  it('should reject icons with unsafe element values', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    service.registerIcon({
      name: 'unsafe-icon',
      viewBox: '0 0 24 24',
      elements: [{ type: 'path', d: 'M0 0h24v24H0z javascript:alert(1)' }],
    });

    expect(service.hasIcon('unsafe-icon')).toBe(false);
  });

  it('should reject external paint references in custom icons', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    service.registerIcon({
      name: 'external-paint',
      viewBox: '0 0 24 24',
      elements: [
        { type: 'path', d: 'M0 0h24v24H0z', fill: 'url(https://evil/x#y)' },
      ],
    });
    service.registerIcon({
      name: 'data-paint',
      viewBox: '0 0 24 24',
      elements: [
        { type: 'path', d: 'M0 0h24v24H0z', fill: 'data:image/svg+xml,x' },
      ],
    });

    expect(service.hasIcon('external-paint')).toBe(false);
    expect(service.hasIcon('data-paint')).toBe(false);
  });

  it('should consume only the provisioned selective definitions', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('check')).toBe(true);
    expect(service.hasIcon('x')).toBe(false);
    expect(service.getRenderConcept('check')?.name).toBe('check');
    expect(service.getRenderConcept('bookmark')).toBeUndefined();
    expect(service.getIcon('check')?.elements.length).toBeGreaterThan(0);
  });

  it('should compose icon sets from multiple providers with deduplication', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIconSet([SOLARIS_ICON_CHECK]),
        provideSolarisIconSet([SOLARIS_ICON_CHECK, SOLARIS_ICON_X]),
      ],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.hasIcon('check')).toBe(true);
    expect(service.hasIcon('x')).toBe(true);
    expect(service.hasIcon('bookmark')).toBe(false);
  });

  it('should never overwrite a provisioned definition with custom art', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIcons({
          icons: [SOLARIS_ICON_CHECK],
          extraIcons: [
            {
              name: 'check',
              viewBox: '0 0 48 48',
              elements: [{ type: 'path', d: 'M0 0h48v48H0z' }],
            },
          ],
        }),
      ],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(
      service.getRenderConcept('check')?.artworks['outline'],
    ).toBeDefined();
    expect(service.getIcon('check')?.viewBox).toBe('0 0 24 24');
  });

  it('should freeze provisioned definitions against external mutation', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const concept = service.getRenderConcept('check');

    expect(concept).toBeDefined();
    expect(Object.isFrozen(concept)).toBe(true);
    expect(Object.isFrozen(concept?.artworks['outline'])).toBe(true);
    const viewBox = concept?.artworks['outline']?.viewBox;
    try {
      (concept as { name?: string }).name = 'mutated';
    } catch {
      // Exception: frozen-assignment — frozen stored concepts reject assignment in strict mode.
    }
    expect(service.getRenderConcept('check')?.name).toBe('check');
    expect(
      service.getRenderConcept('check')?.artworks['outline']?.viewBox,
    ).toBe(viewBox);
  });

  it('should keep availability, artwork, and declared variant consistent', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const availability = service.availabilityByName;

    expect(availability.size).toBeGreaterThan(200);
    for (const [name, available] of availability) {
      const concept = service.getRenderConcept(name);
      expect(concept?.name).toBe(name);
      expect(concept?.availability).toEqual(available);
      expect(concept?.artworks['outline']).toBeDefined();
      for (const variant of ['solid', 'duotone'] as const) {
        if (available[variant] === 'dedicated') {
          expect(concept?.artworks[variant]).toBeDefined();
        } else {
          expect(concept?.artworks[variant]).toBeUndefined();
        }
      }
    }
  });

  it('should expose the full catalog for unknown-concept diagnostics', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);

    expect(service.knownNames.has('check')).toBe(true);
    expect(service.knownNames.has('bookmark')).toBe(true);
    expect(service.knownNames.has('not-a-real-icon')).toBe(false);
    expect(service.availabilityByName.has('check')).toBe(true);
    expect(service.availabilityByName.has('bookmark')).toBe(false);
  });

  it('should expose custom definitions as effective render concepts', () => {
    const customIcon: SolarisIconDefinition = {
      name: 'custom-star',
      viewBox: '0 0 24 24',
      elements: [
        { type: 'path', d: 'M12 2l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z' },
      ],
    };
    TestBed.configureTestingModule({
      providers: [provideSolarisIcons({ extraIcons: [customIcon] })],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    const concept = service.getRenderConcept('custom-star');

    expect(concept?.name).toBe('custom-star');
    expect(concept?.availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    });
    expect(concept?.artworks['outline']?.nodes.length).toBe(1);
  });

  it('should reject definitions with unsupported element types', () => {
    TestBed.configureTestingModule({
      providers: [provideSolarisIconSet([SOLARIS_ICON_CHECK])],
    });

    const service = TestBed.inject(SolarisIconRegistryService);
    service.registerIcon({
      name: 'masked',
      viewBox: '0 0 24 24',
      elements: [{ type: 'mask' as never, d: 'M0 0h24v24H0z' }],
    });

    expect(service.hasIcon('masked')).toBe(false);
  });

  it('should flatten containers when projecting to legacy definitions', () => {
    const concept: SolarisIconRenderConcept = {
      name: 'nested',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      },
      artworks: {
        outline: {
          viewBox: '0 0 24 24',
          root: {},
          semanticsProvenance: 'legacy-unconfirmed',
          nodes: [
            {
              tag: 'g',
              attrs: {},
              children: [
                {
                  tag: 'path',
                  attrs: { d: 'M0 0h24' },
                  children: [
                    {
                      tag: 'circle',
                      attrs: { cx: 1, cy: 1, r: 1 },
                      children: [],
                    },
                  ],
                },
              ],
            },
            {
              tag: 'mask',
              attrs: { id: 'nested-mask' },
              children: [{ tag: 'rect', attrs: { width: '24' }, children: [] }],
            },
          ],
        },
      },
    };

    const legacy = renderConceptToLegacyDefinition(concept);

    expect(legacy.name).toBe('nested');
    expect(legacy.elements.map((element) => element.type)).toEqual([
      'path',
      'circle',
      'rect',
    ]);
  });
});
