export { SolarisIconRegistryService } from './service/solaris-icon-registry.service';
export { isValidSolarisIconDefinition } from './service/solaris-icon-registry.service';
export {
  resolveSolarisIconVariant,
  resolveSolarisRegisteredIcon,
} from './service/solaris-icon-resolution';
export {
  isKnownConceptName,
  resolveIconVariant,
  resolveRegisteredIcon,
} from './service/solaris-icon-resolution';
export type {
  SolarisAngularResolutionInput,
  SolarisIconDiagnosticCode,
  SolarisIconDiagnosticHandler,
  SolarisIconResolution,
  SolarisIconResolutionDiagnostic,
  SolarisIconResolutionOptions,
  SolarisIconResolutionProvenance,
  SolarisIconResolutionReason,
  SolarisIconVariantAvailability,
} from './service/solaris-icon-resolution';
export {
  SOLARIS_ICON_CATALOG,
  SOLARIS_ICON_DEFINITIONS,
} from './token/solaris-icon-definitions.tokens';
export { provideSolarisIcons } from './provider/provide-solaris-icons';
export { provideSolarisIconSet } from './provider/provide-solaris-icon-set';
export { provideSolarisIconConsumption } from './provider/provide-solaris-icon-consumption';
export {
  SOLARIS_ICON_DIAGNOSTICS,
  SOLARIS_ICON_STRICT_RESOLUTION,
} from './token/solaris-icon-consumption.tokens';
export type { SolarisIconConsumptionConfig } from './token/solaris-icon-consumption.tokens';
export {
  sanitizeIconSvgInner,
  isSafeIconSvgInner,
} from './service/solaris-icon-sanitizer';
export { iconElementsToInner } from './service/solaris-icon-serializer';
export {
  iconElementsToNodes,
  sanitizedInnerToNodes,
} from './service/solaris-icon-nodes';
export type {
  SolarisIconSvgNode,
  SolarisIconSvgNodeTag,
} from './service/solaris-icon-nodes';
export { SOLARIS_ICONS_METADATA } from './icons/generated/solaris-icons-metadata';
export { SOLARIS_SOLID_SVG } from './icons/generated/solaris-icons-solid-svg';
export { SOLARIS_DUOTONE_SVG } from './icons/generated/solaris-icons-duotone-svg';
export { SOLARIS_BUILT_IN_ICONS } from './icons/solaris-built-in-icons';

export { SOLARIS_ICONS_CONFIG } from './token/solaris-icon.tokens';

export type { SolarisIconDefinition } from './model/solaris-icon-definition.interface';
export type {
  SvgElement,
  SvgPathElement,
  SvgLineElement,
  SvgPolylineElement,
  SvgPolygonElement,
  SvgCircleElement,
  SvgRectElement,
  SvgEllipseElement,
} from './model/solaris-icon-definition.interface';
export type {
  SolarisIconName,
  SolarisBuiltInIcon,
} from './model/solaris-icon.types';
export type {
  SolarisIconRenderArtwork,
  SolarisIconRenderConcept,
  SolarisIconRenderConceptAvailability,
  SolarisIconRenderNode,
  SolarisIconRenderNodeSemantics,
  SolarisIconRenderNodeTag,
  SolarisIconRenderSemanticsProvenance,
} from './model/solaris-icon-render.types';
export type {
  SolarisIconVariant,
  SolarisIconClass,
  SolarisIconMetadata,
  SolarisIconVariantContent,
} from './model/solaris-icon-variant.types';
export type { SolarisIconsConfig } from './token/solaris-icon.tokens';
