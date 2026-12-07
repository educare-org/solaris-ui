import type { SolarisBreadcrumbItem } from '@solaris-ui/angular';

import type { ShowcaseDocsPageNav } from '../../../shell/docs-page-header/docs-page-header';

export const MOTION_LAB_BREADCRUMBS: readonly SolarisBreadcrumbItem[] = [
  {
    labelKey: 'shell.sidebar.section.motion',
    href: '/motion/lab',
  },
  {
    labelKey: 'shell.sidebar.item.motion-lab',
    current: true,
  },
];

export const MOTION_LAB_PREV: ShowcaseDocsPageNav = {
  labelKey: 'shell.sidebar.item.translate',
  route: '/services/translate',
};

export type MotionLabMode =
  | 'profiles'
  | 'easing'
  | 'interactions'
  | 'presence'
  | 'spatial'
  | 'brand';

export type MotionLabProfile = 'off' | 'subtle' | 'standard' | 'expressive';
export type MotionLabInteraction = 'button' | 'switch' | 'segmented';
export type MotionLabButtonState = 'enabled' | 'disabled' | 'loading';
export type MotionLabPresence = 'popover' | 'expand';
export type MotionLabSpatial = 'resize' | 'stagger';
export type MotionLabEasingName =
  | 'standard'
  | 'precision'
  | 'fluid'
  | 'elastic'
  | 'custom';

export interface MotionLabNavigationItem {
  readonly id: MotionLabMode;
  readonly labelKey: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
}

export interface MotionLabEasing {
  readonly name: Exclude<MotionLabEasingName, 'custom'>;
  readonly curve: readonly [number, number, number, number];
  readonly token: string;
}

export interface MotionLabInspectorEntry {
  readonly kind: 'production' | 'effective' | 'override' | 'experimental';
  readonly label: string;
  readonly caption: string;
  readonly value: string;
}

export const MOTION_LAB_NAVIGATION: readonly MotionLabNavigationItem[] = [
  {
    id: 'profiles',
    labelKey: 'motion-lab.nav.profiles',
    titleKey: 'motion-lab.study.profiles.title',
    descriptionKey: 'motion-lab.study.profiles.description',
  },
  {
    id: 'easing',
    labelKey: 'motion-lab.nav.easing',
    titleKey: 'motion-lab.study.easing.title',
    descriptionKey: 'motion-lab.study.easing.description',
  },
  {
    id: 'interactions',
    labelKey: 'motion-lab.nav.interactions',
    titleKey: 'motion-lab.study.interactions.title',
    descriptionKey: 'motion-lab.study.interactions.description',
  },
  {
    id: 'presence',
    labelKey: 'motion-lab.nav.presence',
    titleKey: 'motion-lab.study.presence.title',
    descriptionKey: 'motion-lab.study.presence.description',
  },
  {
    id: 'spatial',
    labelKey: 'motion-lab.nav.spatial',
    titleKey: 'motion-lab.study.spatial.title',
    descriptionKey: 'motion-lab.study.spatial.description',
  },
  {
    id: 'brand',
    labelKey: 'motion-lab.nav.brand',
    titleKey: 'motion-lab.study.brand.title',
    descriptionKey: 'motion-lab.study.brand.description',
  },
];

export const MOTION_LAB_PROFILES: readonly MotionLabProfile[] = [
  'off',
  'subtle',
  'standard',
  'expressive',
];

export const MOTION_LAB_EASINGS: readonly MotionLabEasing[] = [
  {
    name: 'standard',
    curve: [0.4, 0, 0.2, 1],
    token: '--solaris-motion-easing-standard',
  },
  {
    name: 'precision',
    curve: [0.2, 0.75, 0.25, 1],
    token: '--solaris-motion-easing-precision',
  },
  {
    name: 'fluid',
    curve: [0.16, 1, 0.3, 1],
    token: '--solaris-motion-easing-fluid',
  },
  {
    name: 'elastic',
    curve: [0.22, 1.12, 0.36, 1],
    token: '--solaris-motion-easing-elastic',
  },
];

export const MOTION_LAB_SPEEDS: readonly number[] = [0.25, 0.5, 1];
export const MOTION_LAB_STAGGER_STEPS: readonly number[] = [0, 40, 80];
export const MOTION_LAB_CUSTOM_DURATION = 400;
export const MOTION_LAB_SPATIAL_RESIZE_DURATION = 320;
export const MOTION_LAB_BRAND_DURATION = 680;
export const MOTION_LAB_ORBITAL_SIZES: readonly number[] = [
  16, 24, 32, 48, 96, 160,
];

export interface MotionLabProfileSpec {
  readonly profile: MotionLabProfile;
  readonly durationMs: number;
  readonly distancePx: number;
  readonly staggerMs: number;
}

export const MOTION_LAB_PROFILE_SPECS: readonly MotionLabProfileSpec[] = [
  { profile: 'off', durationMs: 0, distancePx: 0, staggerMs: 0 },
  { profile: 'subtle', durationMs: 300, distancePx: 2, staggerMs: 0 },
  { profile: 'standard', durationMs: 300, distancePx: 4, staggerMs: 0 },
  { profile: 'expressive', durationMs: 300, distancePx: 6, staggerMs: 40 },
];

export type MotionLabOverrideTarget =
  | 'interactions-button'
  | 'interactions-switch'
  | 'interactions-segmented'
  | 'presence'
  | 'spatial-resize'
  | 'spatial-stagger';

export interface MotionLabOverrideTargetDef {
  readonly id: MotionLabOverrideTarget;
  readonly labelKey: string;
}

export const MOTION_LAB_OVERRIDE_TARGETS: readonly MotionLabOverrideTargetDef[] =
  [
    {
      id: 'interactions-button',
      labelKey: 'motion-lab.override.target.button',
    },
    {
      id: 'interactions-switch',
      labelKey: 'motion-lab.override.target.switch',
    },
    {
      id: 'interactions-segmented',
      labelKey: 'motion-lab.override.target.segmented',
    },
    { id: 'presence', labelKey: 'motion-lab.override.target.presence' },
    { id: 'spatial-resize', labelKey: 'motion-lab.override.target.resize' },
    { id: 'spatial-stagger', labelKey: 'motion-lab.override.target.stagger' },
  ];

export interface MotionLabOverride {
  readonly duration: number;
  readonly easing: string;
}

export const MOTION_LAB_PROFILE_CODE = [
  '<section data-motion-profile="subtle">',
  '  <app-dense-workspace />',
  '</section>',
].join('\n');

export const MOTION_LAB_EASING_CODE = [
  '.motion-target {',
  '  transition-property: transform;',
  '  transition-duration: 400ms;',
  '  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);',
  '}',
].join('\n');

export const MOTION_LAB_INTERACTION_CODE = [
  '<button solaris-button [loading]="saving()">',
  '  Save changes',
  '</button>',
].join('\n');

export const MOTION_LAB_PRESENCE_CODE = [
  '<button',
  '  solaris-button',
  '  solaris-popover-trigger',
  '  [solarisPopoverTriggerFor]="preferences"',
  '>',
  '  Open preferences',
  '</button>',
  '<ng-template solaris-popover #preferences="solarisPopover">',
  '  <app-preferences />',
  '</ng-template>',
].join('\n');

export const MOTION_LAB_SPATIAL_CODE = [
  '.workspace {',
  '  transition: grid-template-columns',
  '    var(--solaris-motion-duration-spatial)',
  '    var(--solaris-motion-easing-fluid);',
  '}',
].join('\n');

export const MOTION_LAB_ORBITAL_CODE = [
  '.orbital__arcs {',
  '  transform-box: fill-box;',
  '  transform-origin: center;',
  '  animation: solaris-motion-orbital-rotation',
  '    var(--solaris-motion-duration-expressive)',
  '    var(--solaris-motion-easing-fluid) 1 both;',
  '}',
].join('\n');

export const MOTION_LAB_CODE: Readonly<Record<MotionLabMode, string>> = {
  profiles: MOTION_LAB_PROFILE_CODE,
  easing: MOTION_LAB_EASING_CODE,
  interactions: MOTION_LAB_INTERACTION_CODE,
  presence: MOTION_LAB_PRESENCE_CODE,
  spatial: MOTION_LAB_SPATIAL_CODE,
  brand: MOTION_LAB_ORBITAL_CODE,
};
