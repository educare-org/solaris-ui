import type { TokenGroup } from './lab.model';

export const EXPERIMENTAL_PRIMITIVES = {
  white: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 1, 1], alpha: 1 },
  },
  paper: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.98, 0.98, 0.98], alpha: 1 },
  },
  mist: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.95, 0.95, 0.95], alpha: 1 },
  },
  line: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.85, 0.85, 0.85], alpha: 1 },
  },
  silver: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.72, 0.72, 0.72], alpha: 1 },
  },
  smoke: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.64, 0.64, 0.64], alpha: 1 },
  },
  steel: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.43, 0.43, 0.43], alpha: 1 },
  },
  slate: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.38, 0.38, 0.38], alpha: 1 },
  },
  graphite: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.25, 0.25, 0.25], alpha: 1 },
  },
  charcoal: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.18, 0.18, 0.18], alpha: 1 },
  },
  coal: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.12, 0.12, 0.12], alpha: 1 },
  },
  ink: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.08, 0.08, 0.08], alpha: 1 },
  },
  black: {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0, 0, 0], alpha: 1 },
  },
  'cobalt-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.1608, 0.3373, 0.8706],
      alpha: 1,
    },
  },
  'cobalt-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.4471, 0.6078, 1], alpha: 1 },
  },
  'iris-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.4706, 0.2824, 0.8392],
      alpha: 1,
    },
  },
  'iris-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.698, 0.5412, 1], alpha: 1 },
  },
  'vermilion-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.7098, 0.2275, 0.1255],
      alpha: 1,
    },
  },
  'vermilion-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 0.5725, 0.3608], alpha: 1 },
  },
  'success-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.098, 0.451, 0.2902],
      alpha: 1,
    },
  },
  'success-dark': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.302, 0.851, 0.5647],
      alpha: 1,
    },
  },
  'warning-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.9804, 0.8, 0.0824], alpha: 1 },
  },
  'warning-dark': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.9608, 0.7373, 0.2392],
      alpha: 1,
    },
  },
  'danger-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.7255, 0.1686, 0.2157],
      alpha: 1,
    },
  },
  'danger-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 0.4706, 0.5216], alpha: 1 },
  },
  'success-ink-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.08, 0.37, 0.23], alpha: 1 },
  },
  'warning-ink-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.4196, 0.3059, 0],
      alpha: 1,
    },
  },
  'danger-ink-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.61, 0.13, 0.17], alpha: 1 },
  },
  'danger-ink-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 0.59, 0.62], alpha: 1 },
  },
  'cobalt-hc-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.1176, 0.251, 0.7216],
      alpha: 1,
    },
  },
  'cobalt-hc-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.5608, 0.6902, 1], alpha: 1 },
  },
  'iris-hc-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.3725, 0.2118, 0.7059],
      alpha: 1,
    },
  },
  'iris-hc-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.7608, 0.651, 1], alpha: 1 },
  },
  'vermilion-hc-light': {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [0.5765, 0.1882, 0.1098],
      alpha: 1,
    },
  },
  'space-1': { $type: 'dimension', $value: { value: 4, unit: 'px' } },
  'space-2': { $type: 'dimension', $value: { value: 8, unit: 'px' } },
  'space-3': { $type: 'dimension', $value: { value: 12, unit: 'px' } },
  'space-4': { $type: 'dimension', $value: { value: 16, unit: 'px' } },
  'space-6': { $type: 'dimension', $value: { value: 24, unit: 'px' } },
  'space-8': { $type: 'dimension', $value: { value: 32, unit: 'px' } },
  'leading-20': { $type: 'dimension', $value: { value: 20, unit: 'px' } },
  'size-14': { $type: 'dimension', $value: { value: 14, unit: 'px' } },
  'size-16': { $type: 'dimension', $value: { value: 16, unit: 'px' } },
  'size-28': { $type: 'dimension', $value: { value: 28, unit: 'px' } },
  'size-34': { $type: 'dimension', $value: { value: 34, unit: 'px' } },
  'size-40': { $type: 'dimension', $value: { value: 40, unit: 'px' } },
  'radius-0': { $type: 'dimension', $value: { value: 0, unit: 'px' } },
  'radius-4': { $type: 'dimension', $value: { value: 4, unit: 'px' } },
  'radius-8': { $type: 'dimension', $value: { value: 8, unit: 'px' } },
  'border-1': { $type: 'dimension', $value: { value: 1, unit: 'px' } },
  'border-2': { $type: 'dimension', $value: { value: 2, unit: 'px' } },
  'focus-3': { $type: 'dimension', $value: { value: 3, unit: 'px' } },
  'font-instrument': {
    $type: 'fontFamily',
    $value: ['Instrument Sans', 'sans-serif'],
  },
  'font-geist': { $type: 'fontFamily', $value: ['Geist Sans', 'sans-serif'] },
  'font-mono': { $type: 'fontFamily', $value: ['IBM Plex Mono', 'monospace'] },
  'weight-400': { $type: 'fontWeight', $value: 400 },
  'weight-500': { $type: 'fontWeight', $value: 500 },
  'shadow-flat': { $type: 'string', $value: 'none' },
  'shadow-lifted': {
    $type: 'string',
    $value: '0 8px 24px #00000014, 0 1px 3px #0000000d',
  },
} as const satisfies TokenGroup;
