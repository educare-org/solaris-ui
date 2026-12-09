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
    $value: { colorSpace: 'srgb', components: [0.13, 0.29, 0.8], alpha: 1 },
  },
  'cobalt-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.55, 0.69, 1], alpha: 1 },
  },
  'iris-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.4, 0.23, 0.76], alpha: 1 },
  },
  'iris-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.75, 0.64, 1], alpha: 1 },
  },
  'vermilion-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.6, 0.17, 0.08], alpha: 1 },
  },
  'vermilion-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 0.64, 0.48], alpha: 1 },
  },
  'success-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.08, 0.37, 0.23], alpha: 1 },
  },
  'success-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.44, 0.83, 0.62], alpha: 1 },
  },
  'warning-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.48, 0.3, 0.04], alpha: 1 },
  },
  'warning-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.95, 0.75, 0.33], alpha: 1 },
  },
  'danger-light': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [0.61, 0.13, 0.17], alpha: 1 },
  },
  'danger-dark': {
    $type: 'color',
    $value: { colorSpace: 'srgb', components: [1, 0.59, 0.62], alpha: 1 },
  },
  'space-1': { $type: 'dimension', $value: { value: 4, unit: 'px' } },
  'space-2': { $type: 'dimension', $value: { value: 8, unit: 'px' } },
  'space-3': { $type: 'dimension', $value: { value: 12, unit: 'px' } },
  'space-4': { $type: 'dimension', $value: { value: 16, unit: 'px' } },
  'space-6': { $type: 'dimension', $value: { value: 24, unit: 'px' } },
  'space-8': { $type: 'dimension', $value: { value: 32, unit: 'px' } },
  'size-13': { $type: 'dimension', $value: { value: 13, unit: 'px' } },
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
