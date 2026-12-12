import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import type {
  SolarisIconClass,
  SolarisIconConcept,
  SolarisIconRenderConcept,
  SolarisIconSvgTag,
  SolarisIconVariant,
  SolarisIconVariantArtwork,
} from '../index';
import { toRenderConcept } from '../index';

// Fixtures below are grounded in shipped production files to exercise the
// model contracts (paint order, Fill vs Dim, masks, legacy viewBoxes). They
// are illustrative test data, not approved artwork and not variant-coverage
// claims: intentional availability stays governed by
// docs/standards/icon-design-standard.md.

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);
const MODEL_DIR = path.join(process.cwd(), 'packages', 'icons', 'src', 'model');
const ANGULAR_ICON_DIR = path.join(
  process.cwd(),
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
);

function readCollectionJson(name: string): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(path.join(COLLECTION_DIR, name, 'icon.json'), 'utf-8'),
  ) as Record<string, unknown>;
}

function hasShippedFile(name: string, file: string): boolean {
  return fs.existsSync(path.join(COLLECTION_DIR, name, file));
}

const searchConcept: SolarisIconConcept = {
  name: 'search',
  metadata: {
    categories: ['actions'],
    description: {
      'en-US': 'Magnifying glass',
      'pt-BR': 'Lupa de pesquisa',
      'es-419': 'Lupa de búsqueda',
    },
    keywords: {
      'en-US': ['search', 'find', 'magnifier'],
      'pt-BR': ['buscar', 'procurar', 'lupa'],
      'es-419': ['buscar', 'lupa'],
    },
    provenance: 'Solaris Design Lab iconography pilot',
    artworkNotes:
      'Pilot refined (outline/duotone); secondary: Lens interior disc; handle 2.25 optical compensation against 1.75 ring. See Icon Design Standard 6.1; canonical SVGs from Design Lab pilot 9935c655. Pre-pilot geometry origin unconfirmed.',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline', 'duotone'],
      keywords: ['find', 'buscar', 'procurar'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'absent',
    duotone: 'dedicated',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'circle',
          attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
          children: [],
        },
        {
          tag: 'path',
          attrs: { d: 'M15.9 15.9 20.5 20.5', strokeWidth: 2.25 },
          children: [],
        },
      ],
    },
    duotone: {
      variant: 'duotone',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'authored',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'circle',
          attrs: {
            cx: 10.75,
            cy: 10.75,
            r: 6.5,
            fill: 'currentColor',
            fillOpacity: '0.2',
            stroke: 'none',
          },
          semantics: { role: 'secondary', treatment: 'fill' },
          children: [],
        },
        {
          tag: 'circle',
          attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
          children: [],
        },
        {
          tag: 'path',
          attrs: { d: 'M15.9 15.9 20.5 20.5', strokeWidth: 2.25 },
          children: [],
        },
      ],
    },
  },
};

const downloadConcept: SolarisIconConcept = {
  name: 'download',
  metadata: {
    categories: ['actions'],
    description: {
      'en-US': 'Arrow downloading into a tray',
      'pt-BR': 'Seta baixando para a bandeja',
      'es-419': 'Flecha descargando en la bandeja',
    },
    keywords: {
      'en-US': ['download', 'arrow', 'tray'],
      'pt-BR': ['baixar', 'download', 'seta'],
      'es-419': ['descargar', 'flecha'],
    },
    provenance: 'Solaris Design Lab iconography pilot',
    artworkNotes:
      'Pilot preserved (outline/duotone); secondary: Tray stroke. See Icon Design Standard 6.1; canonical SVGs from Design Lab pilot 9935c655. Pre-pilot geometry origin unconfirmed.',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline', 'duotone'],
      keywords: ['baixar'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'absent',
    duotone: 'dedicated',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: { d: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4' },
          children: [],
        },
        {
          tag: 'polyline',
          attrs: { points: '7 10 12 15 17 10' },
          children: [],
        },
        {
          tag: 'line',
          attrs: { x1: 12, y1: 15, x2: 12, y2: 3 },
          children: [],
        },
      ],
    },
    duotone: {
      variant: 'duotone',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'authored',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4',
            fill: 'none',
            opacity: '0.2',
          },
          semantics: { role: 'secondary', treatment: 'dim' },
          children: [],
        },
        {
          tag: 'polyline',
          attrs: { points: '7 10 12 15 17 10' },
          children: [],
        },
        {
          tag: 'line',
          attrs: { x1: 12, y1: 15, x2: 12, y2: 3 },
          children: [],
        },
      ],
    },
  },
};

const homeConcept: SolarisIconConcept = {
  name: 'home',
  metadata: {
    categories: ['navigation'],
    description: {
      'en-US': 'House with doorway',
      'pt-BR': 'Casa com porta de entrada',
      'es-419': 'Casa con puerta de entrada',
    },
    keywords: {
      'en-US': ['home', 'house', 'start'],
      'pt-BR': ['casa', 'início', 'inicio'],
      'es-419': ['casa', 'inicio'],
    },
    provenance: 'Solaris Design Lab iconography pilot',
    artworkNotes:
      'Pilot redesigned (outline/solid/duotone); secondary: House body; open voided doorway approved (evenodd). See Icon Design Standard 6.1; canonical SVGs from Design Lab pilot 9935c655. Pre-pilot geometry origin unconfirmed.',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline', 'solid', 'duotone'],
      keywords: ['house', 'inicio', 'casa'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'dedicated',
    duotone: 'dedicated',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: { d: 'M14.5 21v-8a1 1 0 00-1-1h-3a1 1 0 00-1 1v8' },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M3 10a2 2 0 01.709-1.528l7-6a2 2 0 012.582 0l7 6A2 2 0 0121 10v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
          },
          children: [],
        },
      ],
    },
    solid: {
      variant: 'solid',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'currentColor',
        stroke: 'none',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M3 10a2 2 0 01.709-1.528l7-6a2 2 0 012.582 0l7 6A2 2 0 0121 10v9a2 2 0 01-2 2H5a2 2 0 01-2-2z M14.5 21v-8a1 1 0 00-1-1h-3a1 1 0 00-1 1v8Z',
            fillRule: 'evenodd',
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M3 10a2 2 0 01.709-1.528l7-6a2 2 0 012.582 0l7 6A2 2 0 0121 10v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 1.75,
          },
          children: [],
        },
      ],
    },
    duotone: {
      variant: 'duotone',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'authored',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M3 10a2 2 0 01.709-1.528l7-6a2 2 0 012.582 0l7 6A2 2 0 0121 10v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
            fill: 'currentColor',
            fillOpacity: '0.2',
            stroke: 'none',
          },
          semantics: { role: 'secondary', treatment: 'fill' },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M3 10a2 2 0 01.709-1.528l7-6a2 2 0 012.582 0l7 6A2 2 0 0121 10v9a2 2 0 01-2 2H5a2 2 0 01-2-2z',
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: { d: 'M14.5 21v-8a1 1 0 00-1-1h-3a1 1 0 00-1 1v8' },
          children: [],
        },
      ],
    },
  },
};

const googleConcept: SolarisIconConcept = {
  name: 'google',
  metadata: {
    categories: ['brands'],
    description: {
      'en-US': 'Google G logo',
      'pt-BR': 'Logotipo G do Google',
      'es-419': 'Logotipo G de Google',
    },
    keywords: {
      'en-US': ['google', 'logo', 'brand'],
      'pt-BR': ['google', 'logotipo', 'marca'],
      'es-419': ['google', 'logotipo', 'marca'],
    },
    provenance: 'unknown',
    artworkNotes: 'Brand artwork with own colors.',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 16 16',
      availableVariants: ['outline'],
      keywords: ['logo', 'brand', 'marca'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'absent',
    duotone: 'absent',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 16 16',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: { fill: 'none' },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M14.9 8.161c0-.476-.039-.954-.121-1.422h-6.64v2.695h3.802a3.24 3.24 0 01-1.407 2.127v1.75h2.269c1.332-1.22 2.097-3.02 2.097-5.15z',
            fill: '#4285F4',
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M8.14 15c1.898 0 3.499-.62 4.665-1.69l-2.268-1.749c-.631.427-1.446.669-2.395.669-1.836 0-3.393-1.232-3.952-2.888H1.85v1.803A7.044 7.044 0 008.14 15z',
            fill: '#34A853',
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M4.187 9.342a4.17 4.17 0 010-2.68V4.859H1.849a6.97 6.97 0 000 6.286l2.338-1.803z',
            fill: '#FBBC04',
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M8.14 3.77a3.837 3.837 0 012.7 1.05l2.01-1.999a6.786 6.786 0 00-4.71-1.82 7.042 7.042 0 00-6.29 3.858L4.186 6.66c.556-1.658 2.116-2.89 3.952-2.89z',
            fill: '#EA4335',
          },
          children: [],
        },
      ],
    },
  },
};

const bookmarkConcept: SolarisIconConcept = {
  name: 'bookmark',
  metadata: {
    categories: ['actions'],
    description: {
      'en-US': 'Bookmark ribbon',
      'pt-BR': 'Fita de favorito',
      'es-419': 'Cinta de marcador',
    },
    keywords: {
      'en-US': ['bookmark', 'save', 'favorite'],
      'pt-BR': ['favorito', 'salvar', 'marcador'],
      'es-419': ['marcador', 'guardar', 'favorito'],
    },
    provenance: 'unknown',
    legacy: {
      class: 'fillable',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['save', 'favorite', 'salvar', 'favorito'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'synthetic',
    duotone: 'synthetic',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M19 21l-7-4-7 4V5a2 2 0 012-2h10a2 2 0 012 2v16z',
          },
          children: [],
        },
      ],
    },
  },
};

const contrastConcept: SolarisIconConcept = {
  name: 'contrast',
  metadata: {
    categories: ['theme'],
    description: {
      'en-US': 'Half-filled contrast circle',
      'pt-BR': 'Círculo de contraste meio preenchido',
      'es-419': 'Círculo de contraste medio lleno',
    },
    keywords: {
      'en-US': ['contrast', 'accessibility', 'theme'],
      'pt-BR': ['contraste', 'acessibilidade'],
      'es-419': ['contraste', 'accesibilidad'],
    },
    provenance: 'unknown',
    artworkNotes: 'Accessibility artwork; non-24 viewBox (122.88).',
    legacy: {
      class: 'fillable',
      viewBox: '0 0 122.88 122.88',
      availableVariants: ['outline'],
      keywords: ['acessibilidade', 'accessibility'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'synthetic',
    duotone: 'dedicated',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 122.88 122.88',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: { fill: 'none' },
      nodes: [
        {
          tag: 'path',
          attrs: {
            d: 'M122.88,61.44c0,8.47-1.5,16.34-4.5,23.58c-0.49,1.19-1.02,2.35-1.59,3.49c-2.92,5.89-6.89,11.35-11.92,16.36c-1.67,1.68-3.4,3.24-5.17,4.68c-1.78,1.45-3.61,2.78-5.48,3.98c-9.65,6.23-20.58,9.34-32.78,9.34c-8.47,0-16.33-1.5-23.58-4.5c-1.19-0.49-2.35-1.02-3.49-1.59c-5.89-2.92-11.35-6.89-16.36-11.92c-1.68-1.67-3.24-3.4-4.68-5.17c-1.45-1.78-2.78-3.61-3.98-5.48C3.11,84.58,0,73.64,0,61.44c0-8.47,1.5-16.33,4.5-23.58c0.49-1.19,1.02-2.35,1.59-3.49c2.92-5.89,6.89-11.35,11.92-16.36c1.67-1.68,3.4-3.24,5.17-4.68c1.78-1.45,3.61-2.78,5.48-3.98C38.3,3.11,49.24,0,61.44,0c8.47,0,16.33,1.5,23.58,4.5c1.19,0.49,2.35,1.02,3.49,1.59c5.89,2.92,11.35,6.89,16.36,11.92c1.68,1.67,3.24,3.4,4.68,5.17c1.45,1.78,2.78,3.61,3.98,5.48C119.77,38.3,122.88,49.24,122.88,61.44M61.44,10.96c-27.88,0-50.48,22.6-50.48,50.48c0,27.88,22.6,50.48,50.48,50.48c27.88,0,50.48-22.6,50.48-50.48C111.92,33.56,89.32,10.96,61.44,10.96',
            fill: 'currentColor',
            fillRule: 'evenodd',
            clipRule: 'evenodd',
          },
          children: [],
        },
      ],
    },
    duotone: {
      variant: 'duotone',
      viewBox: '0 0 122.88 122.88',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: { fill: 'none' },
      nodes: [
        {
          tag: 'circle',
          attrs: {
            cx: 61.44,
            cy: 61.44,
            r: 61.44,
            fill: 'currentColor',
            opacity: 0.2,
          },
          semantics: { role: 'secondary', treatment: 'fill' },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M122.88,61.44c0,8.47-1.5,16.34-4.5,23.58c-0.49,1.19-1.02,2.35-1.59,3.49c-2.92,5.89-6.89,11.35-11.92,16.36c-1.67,1.68-3.4,3.24-5.17,4.68c-1.78,1.45-3.61,2.78-5.48,3.98c-9.65,6.23-20.58,9.34-32.78,9.34c-8.47,0-16.33-1.5-23.58-4.5c-1.19-0.49-2.35-1.02-3.49-1.59c-5.89-2.92-11.35-6.89-16.36-11.92c-1.68-1.67-3.24-3.4-4.68-5.17c-1.45-1.78-2.78-3.61-3.98-5.48C3.11,84.58,0,73.64,0,61.44c0-8.47,1.5-16.33,4.5-23.58c0.49-1.19,1.02-2.35,1.59-3.49c2.92-5.89,6.89-11.35,11.92-16.36c1.67-1.68,3.4-3.24,5.17-4.68c1.78-1.45,3.61-2.78,5.48-3.98C38.3,3.11,49.24,0,61.44,0c8.47,0,16.33,1.5,23.58,4.5c1.19,0.49,2.35,1.02,3.49,1.59c5.89,2.92,11.35,6.89,16.36,11.92c1.68,1.67,3.24,3.4,4.68,5.17c1.45,1.78,2.78,3.61,3.98,5.48C119.77,38.3,122.88,49.24,122.88,61.44M61.44,10.96c-27.88,0-50.48,22.6-50.48,50.48c0,27.88,22.6,50.48,50.48,50.48c27.88,0,50.48-22.6,50.48-50.48C111.92,33.56,89.32,10.96,61.44,10.96',
            fill: 'currentColor',
            fillRule: 'evenodd',
            clipRule: 'evenodd',
          },
          children: [],
        },
      ],
    },
  },
};

// Grounded in the shipped cancel artwork: the only dedicated Solid in the
// pilot-adjacent fixtures that still carries a mask-based knockout. It
// exercises masks and internal references as model data.
const cancelConcept: SolarisIconConcept = {
  name: 'cancel',
  metadata: {
    categories: ['status'],
    description: {
      'en-US': 'Circle with diagonal slash',
      'pt-BR': 'Círculo com barra diagonal',
      'es-419': 'Círculo con barra diagonal',
    },
    keywords: {
      'en-US': ['cancel', 'close', 'block'],
      'pt-BR': ['cancelar', 'fechar', 'bloquear'],
      'es-419': ['cancelar', 'cerrar', 'bloquear'],
    },
    provenance: 'unknown',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['close', 'cancelar'],
    },
  },
  availability: {
    outline: 'dedicated',
    solid: 'dedicated',
    duotone: 'dedicated',
  },
  artworks: {
    outline: {
      variant: 'outline',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      nodes: [
        { tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 }, children: [] },
        {
          tag: 'path',
          attrs: { d: 'M4.929 4.929 19.07 19.071' },
          children: [],
        },
      ],
    },
    solid: {
      variant: 'solid',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {},
      nodes: [
        {
          tag: 'mask',
          attrs: { id: 'cancel-solid-mask' },
          children: [
            {
              tag: 'circle',
              attrs: { cx: 12, cy: 12, r: 10, fill: '#fff' },
              children: [],
            },
            {
              tag: 'path',
              attrs: {
                d: 'M4.929 4.929 19.07 19.071',
                stroke: '#000',
                strokeWidth: 3,
                strokeLinecap: 'round',
                fill: 'none',
              },
              children: [],
            },
          ],
        },
        {
          tag: 'circle',
          attrs: {
            cx: 12,
            cy: 12,
            r: 10,
            fill: 'currentColor',
            mask: 'url(#cancel-solid-mask)',
          },
          children: [],
        },
      ],
    },
    duotone: {
      variant: 'duotone',
      viewBox: '0 0 24 24',
      semanticsProvenance: 'legacy-unconfirmed',
      rootPresentation: {},
      nodes: [
        {
          tag: 'circle',
          attrs: { cx: 12, cy: 12, r: 10, fill: 'currentColor', opacity: 0.2 },
          children: [],
        },
        {
          tag: 'circle',
          attrs: {
            cx: 12,
            cy: 12,
            r: 10,
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2,
          },
          children: [],
        },
        {
          tag: 'path',
          attrs: {
            d: 'M4.929 4.929 19.07 19.071',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2,
            strokeLinecap: 'round',
          },
          children: [],
        },
      ],
    },
  },
};

const concepts = [
  searchConcept,
  downloadConcept,
  homeConcept,
  cancelConcept,
  googleConcept,
  bookmarkConcept,
  contrastConcept,
];

// Illustrative capability fixture: no shipped file uses <g> today. This tree
// proves the model carries hierarchy, group-level opacity/transform, paint
// order, and interleaved primary/secondary regions in a single tree without
// splitting geometry into layer arrays. Not shipped artwork.
const interleavedGroupArtwork: SolarisIconVariantArtwork = {
  variant: 'duotone',
  viewBox: '0 0 24 24',
  semanticsProvenance: 'authored',
  rootPresentation: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
  nodes: [
    { tag: 'path', attrs: { d: 'M3 12h18' }, children: [] },
    {
      tag: 'g',
      attrs: { fill: 'currentColor', opacity: 0.25 },
      semantics: { role: 'secondary', treatment: 'fill' },
      children: [
        {
          tag: 'rect',
          attrs: { x: 4, y: 4, width: 16, height: 16, rx: 2 },
          children: [],
        },
        {
          tag: 'g',
          attrs: { transform: 'translate(2 2)' },
          children: [
            {
              tag: 'circle',
              attrs: { cx: 10, cy: 10, r: 3 },
              children: [],
            },
          ],
        },
        {
          tag: 'path',
          attrs: { d: 'M6 6l12 12' },
          semantics: { role: 'primary' },
          children: [],
        },
        {
          tag: 'circle',
          attrs: { cx: 18, cy: 18, r: 2 },
          children: [],
        },
      ],
    },
    {
      tag: 'path',
      attrs: {
        d: 'M3 6h18',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        opacity: 0.25,
      },
      semantics: { role: 'secondary', treatment: 'dim' },
      children: [],
    },
  ],
};

function quotedLiterals(source: string): string[] {
  return [...source.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

describe('icon domain model', () => {
  it('preserves paint order across siblings and nesting', () => {
    const outline = homeConcept.artworks['outline'];
    expect(outline?.nodes[0]?.attrs['d']).toContain('M14.5 21v-8');
    expect(outline?.nodes[1]?.tag).toBe('path');

    const duotone = searchConcept.artworks['duotone'];
    expect(duotone?.nodes[0]?.semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
    expect(duotone?.nodes[1]?.semantics).toBeUndefined();
  });

  it('represents the Fill treatment with an integrated silhouette under the primary contour', () => {
    const duotone = searchConcept.artworks['duotone'];
    const secondary = duotone?.nodes[0];
    expect(secondary?.semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
    expect(secondary?.attrs['fill']).toBe('currentColor');
    expect(secondary?.attrs['fillOpacity']).toBe('0.2');
    expect(secondary?.attrs['stroke']).toBe('none');

    const primary = duotone?.nodes[1];
    expect(primary?.semantics).toBeUndefined();
    expect(primary?.attrs['cx']).toBe(secondary?.attrs['cx']);
    expect(primary?.attrs['cy']).toBe(secondary?.attrs['cy']);
    expect(primary?.attrs['r']).toBe(secondary?.attrs['r']);
  });

  it('represents the Dim treatment as stroked detail at independent opacity', () => {
    const duotone = downloadConcept.artworks['duotone'];
    const secondary = duotone?.nodes[0];
    expect(secondary?.semantics).toEqual({
      role: 'secondary',
      treatment: 'dim',
    });
    expect(secondary?.attrs['fill']).toBe('none');
    expect(secondary?.attrs['opacity']).toBe('0.2');

    const primaries = (duotone?.nodes ?? []).slice(1);
    expect(primaries.length).toBeGreaterThan(0);
    for (const node of primaries) {
      expect(node.semantics).toBeUndefined();
      expect(node.attrs['opacity']).toBeUndefined();
      expect(node.attrs['d'] ?? '').not.toContain('M21 15v4');
    }
  });

  it('represents masks and internal references as data without authorizing rendering', () => {
    const solid = cancelConcept.artworks['solid'];
    const mask = solid?.nodes[0];
    expect(mask?.tag).toBe('mask');
    expect(mask?.attrs['id']).toBe('cancel-solid-mask');
    expect(mask?.children).toHaveLength(2);

    const painted = solid?.nodes[1];
    expect(painted?.attrs['mask']).toBe('url(#cancel-solid-mask)');
    expect(mask?.children[0]?.attrs['fill']).toBe('#fff');
    expect(mask?.children[1]?.attrs['stroke']).toBe('#000');
  });

  it('keeps per-element optical compensation separate from root presentation', () => {
    const outline = searchConcept.artworks['outline'];
    expect(outline?.rootPresentation['strokeWidth']).toBe(1.75);
    expect(outline?.nodes[1]?.attrs['strokeWidth']).toBe(2.25);
    expect(outline?.nodes[0]?.attrs['strokeWidth']).toBeUndefined();
  });

  it('carries viewBox and root presentation on each variant artwork', () => {
    expect(googleConcept.artworks['outline']?.viewBox).toBe('0 0 16 16');
    expect(contrastConcept.artworks['outline']?.viewBox).toBe(
      '0 0 122.88 122.88',
    );
    expect(contrastConcept.artworks['duotone']?.viewBox).toBe(
      '0 0 122.88 122.88',
    );
    expect(searchConcept.artworks['outline']?.viewBox).toBe('0 0 24 24');

    expect(downloadConcept.artworks['outline']?.rootPresentation).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.75,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
    expect(downloadConcept.artworks['duotone']?.rootPresentation).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.75,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
    expect(googleConcept.artworks['outline']?.rootPresentation).toEqual({
      fill: 'none',
    });

    for (const concept of concepts) {
      expect(concept).not.toHaveProperty('viewBox');
      expect(concept).not.toHaveProperty('rootPresentation');
      expect(concept).not.toHaveProperty('effectiveVariants');
      expect(concept).not.toHaveProperty('searchKeywords');
    }
  });

  it('preserves legacy viewBoxes and own colors verbatim', () => {
    expect(googleConcept.metadata.legacy.viewBox).toBe('0 0 16 16');
    expect(googleConcept.artworks['outline']?.viewBox).toBe('0 0 16 16');
    expect(googleConcept.artworks['outline']?.nodes[0]?.attrs['fill']).toBe(
      '#4285F4',
    );
    expect(contrastConcept.metadata.legacy.viewBox).toBe('0 0 122.88 122.88');
    expect(
      contrastConcept.artworks['outline']?.nodes[0]?.attrs['fillRule'],
    ).toBe('evenodd');
  });

  it('keeps the persisted collection metadata verbatim with the identifier inferred from the directory', () => {
    for (const concept of concepts) {
      expect(concept.metadata).toEqual(readCollectionJson(concept.name));
      expect(concept.metadata).not.toHaveProperty('name');
      expect(
        fs.existsSync(path.join(COLLECTION_DIR, concept.name, 'outline.svg')),
      ).toBe(true);
    }
  });

  it('keeps trilingual search data per locale instead of a single indistinct array', () => {
    for (const concept of concepts) {
      expect(Object.keys(concept.metadata.description).sort()).toEqual([
        'en-US',
        'es-419',
        'pt-BR',
      ]);
      expect(Object.keys(concept.metadata.keywords).sort()).toEqual([
        'en-US',
        'es-419',
        'pt-BR',
      ]);
      for (const locale of ['en-US', 'pt-BR', 'es-419'] as const) {
        expect(concept.metadata.description[locale]?.length).toBeGreaterThan(0);
        expect(concept.metadata.keywords[locale]?.length).toBeGreaterThan(0);
      }
    }
  });

  it('holds variant availability in a single source without duplicating artwork presence', () => {
    for (const concept of concepts) {
      const { availability, artworks } = concept;
      expect(availability.outline).toBe('dedicated');
      expect(artworks['outline']).toBeDefined();

      for (const variant of ['solid', 'duotone'] as const) {
        const state = availability[variant];
        const fileExists = hasShippedFile(concept.name, `${variant}.svg`);
        if (state === 'dedicated') {
          expect(fileExists).toBe(true);
          expect(artworks[variant]).toBeDefined();
          expect(artworks[variant]?.viewBox).toBe(
            concept.metadata.legacy.viewBox,
          );
        } else {
          expect(fileExists).toBe(false);
          expect(artworks[variant]).toBeUndefined();
        }
      }
    }

    expect(bookmarkConcept.availability.solid).toBe('synthetic');
    expect(bookmarkConcept.availability.duotone).toBe('synthetic');
    expect(contrastConcept.availability.solid).toBe('synthetic');
    expect(contrastConcept.availability.duotone).toBe('dedicated');
    expect(googleConcept.availability.solid).toBe('absent');
    expect(googleConcept.availability.duotone).toBe('absent');
  });

  it('carries hierarchy, group transforms, and interleaved regions in a single tree', () => {
    expect(interleavedGroupArtwork).not.toHaveProperty('layers');

    const [baseline, group, trailing] = interleavedGroupArtwork.nodes;
    expect(baseline?.semantics).toBeUndefined();
    expect(group?.tag).toBe('g');
    expect(group?.attrs['opacity']).toBe(0.25);
    expect(group?.semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
    expect(group?.children).toHaveLength(4);

    const [inherited, nested, explicit, inheritedTail] = group?.children ?? [];
    expect(inherited?.semantics).toBeUndefined();
    expect(nested?.tag).toBe('g');
    expect(nested?.attrs['transform']).toBe('translate(2 2)');
    expect(nested?.children).toHaveLength(1);
    expect(nested?.children[0]?.semantics).toBeUndefined();
    expect(explicit?.semantics).toEqual({ role: 'primary' });
    expect(inheritedTail?.semantics).toBeUndefined();

    expect(trailing?.semantics).toEqual({
      role: 'secondary',
      treatment: 'dim',
    });
    expect(concepts.every((c) => c.name !== 'interleaved-group')).toBe(true);
  });

  it('stays independent of Angular, DOM, and browser globals', () => {
    const sources = fs
      .readdirSync(MODEL_DIR)
      .filter((entry) => entry.endsWith('.ts'))
      .map((entry) => fs.readFileSync(path.join(MODEL_DIR, entry), 'utf-8'));

    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) {
      expect(source).not.toMatch(/@angular\//);
      expect(source).not.toMatch(/\bdocument\./);
      expect(source).not.toMatch(/\bwindow\./);
      expect(source).not.toMatch(
        /HTMLElement|DOMParser|localStorage|navigator\./,
      );
    }

    const imports = sources.flatMap((source) =>
      [...source.matchAll(/^import\s.*?from\s+['"]([^'"]+)['"]/gm)].map(
        (m) => m[1],
      ),
    );
    expect(imports.length).toBeGreaterThan(0);
    for (const specifier of imports) {
      expect(specifier?.startsWith('.')).toBe(true);
    }
  });

  it('matches the current Angular contracts without modifying them', () => {
    const expectedVariants: readonly SolarisIconVariant[] = [
      'outline',
      'solid',
      'duotone',
    ];
    const expectedClasses: readonly SolarisIconClass[] = [
      'fillable',
      'redrawable',
      'stroke-only',
    ];
    const expectedTags: readonly SolarisIconSvgTag[] = [
      'g',
      'mask',
      'path',
      'circle',
      'rect',
      'line',
      'polyline',
      'polygon',
      'ellipse',
    ];

    const variantSource = fs.readFileSync(
      path.join(ANGULAR_ICON_DIR, 'model', 'solaris-icon-variant.types.ts'),
      'utf-8',
    );
    const variantLine = variantSource
      .split('\n')
      .find((line) => line.includes('SolarisIconVariant ='));
    const classLine = variantSource
      .split('\n')
      .find((line) => line.includes('SolarisIconClass ='));
    expect(quotedLiterals(variantLine ?? '')).toEqual([...expectedVariants]);
    expect(quotedLiterals(classLine ?? '')).toEqual([...expectedClasses]);

    const sanitizerSource = fs.readFileSync(
      path.join(ANGULAR_ICON_DIR, 'service', 'solaris-icon-sanitizer.ts'),
      'utf-8',
    );
    const tagsBlock =
      sanitizerSource.split('ALLOWED_TAGS = new Set([')[1]?.split('])')[0] ??
      '';
    expect(quotedLiterals(tagsBlock).sort()).toEqual([...expectedTags].sort());
  });
});

describe('render concept shaping', () => {
  it('strips metadata while keeping name, availability, and artworks', () => {
    const render: SolarisIconRenderConcept = toRenderConcept(
      searchConcept as SolarisIconConcept,
    );
    expect(render).not.toHaveProperty('metadata');
    expect(Object.keys(render).sort()).toEqual(
      ['artworks', 'availability', 'name'].sort(),
    );
    expect(render.name).toBe('search');
    expect(render.availability).toEqual(searchConcept.availability);
    expect(render.artworks).toBe(searchConcept.artworks);
  });
});
