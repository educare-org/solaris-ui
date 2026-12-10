/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic} IconDiagnostic
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariant} IconVariant
 */

const NAME_RE = /^[a-z0-9-]+$/;
const CANONICAL_VIEWBOX = '0 0 24 24';
const CANONICAL_STROKE_WIDTH = 1.75;

const PAINT_KEYS = new Set([
  'fill',
  'stroke',
  'strokeWidth',
  'strokeLinecap',
  'strokeLinejoin',
  'fillOpacity',
  'strokeOpacity',
  'opacity',
  'mask',
  'id',
]);

/**
 * Geometry identity ignoring paint and identity attributes: two nodes share
 * a geometry key when they draw the same shape in the same place.
 *
 * @param {IconNode} node
 * @returns {string}
 */
function geometryKey(node) {
  const record = /** @type {Record<string, string | number>} */ (
    /** @type {unknown} */ (node.attrs)
  );
  const entries = Object.keys(record)
    .filter((key) => !PAINT_KEYS.has(key))
    .sort()
    .map((key) => `${key}=${String(record[key])}`);
  return `${node.tag}|${entries.join(';')}`;
}

/**
 * @param {IconNode[]} nodes
 * @returns {IconNode[]}
 */
function flatten(nodes) {
  /** @type {IconNode[]} */
  const flat = [];
  /** @type {IconNode[]} */
  const stack = [...nodes].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    flat.push(node);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) stack.push(child);
    }
  }
  return flat;
}

/**
 * @param {string} rule
 * @param {string} concept
 * @param {string} detail
 * @param {IconVariant} [variant]
 * @returns {IconDiagnostic}
 */
function diagnostic(rule, concept, detail, variant) {
  if (variant === undefined) {
    return { severity: 'error', rule, concept, detail };
  }
  return {
    severity: 'error',
    rule,
    concept,
    variant,
    file: `${concept}/${variant}.svg`,
    detail,
  };
}

/**
 * @param {string} rule
 * @param {string} concept
 * @param {string} detail
 * @param {IconVariant} [variant]
 * @returns {IconDiagnostic}
 */
function warning(rule, concept, detail, variant) {
  const base = diagnostic(rule, concept, detail, variant);
  return { ...base, severity: 'warning' };
}

/**
 * @param {IconConcept} concept
 * @returns {IconDiagnostic[]}
 */
function checkIdentifier(concept) {
  if (NAME_RE.test(concept.name)) return [];
  return [
    diagnostic(
      'identifier',
      concept.name,
      `concept identifier must match ^[a-z0-9-]+$ (directory-inferred)`,
    ),
  ];
}

/**
 * @param {IconConcept} concept
 * @returns {IconDiagnostic[]}
 */
function checkOutlineRoot(concept) {
  const outline = concept.artworks['outline'];
  if (!outline) {
    return [
      diagnostic(
        'outline-mandatory',
        concept.name,
        'new contributions must ship Outline artwork',
        'outline',
      ),
    ];
  }
  /** @type {IconDiagnostic[]} */
  const findings = [];
  if (outline.viewBox !== CANONICAL_VIEWBOX) {
    findings.push(
      diagnostic(
        'outline-root-viewBox',
        concept.name,
        `new Outline artwork must use the exact ${CANONICAL_VIEWBOX} viewBox, got "${outline.viewBox}"`,
        'outline',
      ),
    );
  }
  if (outline.rootPresentation['strokeWidth'] !== CANONICAL_STROKE_WIDTH) {
    findings.push(
      diagnostic(
        'outline-root-weight',
        concept.name,
        `new Outline artwork must use stroke-width ${CANONICAL_STROKE_WIDTH} at the root, got "${String(outline.rootPresentation['strokeWidth'])}"`,
        'outline',
      ),
    );
  }
  for (const key of /** @type {Array<'strokeLinecap' | 'strokeLinejoin'>} */ ([
    'strokeLinecap',
    'strokeLinejoin',
  ])) {
    if (outline.rootPresentation[key] !== 'round') {
      findings.push(
        warning(
          'outline-root-finish',
          concept.name,
          `non-round ${key} ("${String(outline.rootPresentation[key] ?? 'unset')}") requires a documented optical reason and human approval`,
          'outline',
        ),
      );
    }
  }
  return findings;
}

/**
 * @param {IconConcept} concept
 * @returns {IconDiagnostic[]}
 */
function checkDuotoneSemantics(concept) {
  const duotone = concept.artworks['duotone'];
  if (!duotone) return [];
  const flat = flatten([...duotone.nodes]);
  /** @type {IconDiagnostic[]} */
  const findings = [];
  /**
   * @param {IconNode} node
   * @returns {boolean}
   */
  const hasOpacityMarker = (node) =>
    node.attrs['opacity'] !== undefined ||
    node.attrs['fillOpacity'] !== undefined ||
    node.attrs['strokeOpacity'] !== undefined;

  flat.forEach((node, index) => {
    const semantics = node.semantics;
    if (semantics === undefined || semantics.role !== 'secondary') return;
    if (semantics.treatment === 'fill') {
      const key = geometryKey(node);
      const isPrimary = (/** @type {IconNode} */ other) =>
        other.semantics === undefined || other.semantics.role === 'primary';
      const twinAfter = flat.findIndex(
        (other, otherIndex) =>
          otherIndex > index && isPrimary(other) && geometryKey(other) === key,
      );
      if (twinAfter !== -1) {
        if (!hasOpacityMarker(node)) {
          findings.push(
            warning(
              'duotone-fill-without-opacity',
              concept.name,
              'Fill secondary layer without an opacity marker is invisible next to its primary repaint',
              'duotone',
            ),
          );
        }
        return;
      }
      const sameTagAfter = flat.some(
        (other, otherIndex) =>
          otherIndex > index && isPrimary(other) && other.tag === node.tag,
      );
      const sameTagBefore = flat.some(
        (other, otherIndex) =>
          otherIndex < index && isPrimary(other) && other.tag === node.tag,
      );
      if (sameTagAfter) {
        findings.push(
          warning(
            'duotone-fill-geometry-compensation',
            concept.name,
            'Fill secondary geometry differs from its primary contour repaint: legitimate optical compensation only, verify from rendered output that no leak or involuntary gap appears',
            'duotone',
          ),
        );
        if (!hasOpacityMarker(node)) {
          findings.push(
            warning(
              'duotone-fill-without-opacity',
              concept.name,
              'Fill secondary layer without an opacity marker is invisible next to its primary repaint',
              'duotone',
            ),
          );
        }
        return;
      }
      if (sameTagBefore) {
        findings.push(
          diagnostic(
            'duotone-fill-primary-order',
            concept.name,
            'integrated Fill must precede its primary contour repaint, not follow it',
            'duotone',
          ),
        );
        return;
      }
      const twinBefore = flat.some(
        (other, otherIndex) =>
          otherIndex < index && isPrimary(other) && geometryKey(other) === key,
      );
      if (twinBefore) {
        findings.push(
          diagnostic(
            'duotone-fill-primary-order',
            concept.name,
            'integrated Fill must precede its primary contour repaint, not follow it',
            'duotone',
          ),
        );
        return;
      }
      findings.push(
        warning(
          'duotone-fill-without-primary',
          concept.name,
          'integrated Fill has no recognizable primary contour repaint after it: verify from rendered output that the region reads as an integrated part of the silhouette with no leak or involuntary gap (exact coordinate equality is never the criterion)',
          'duotone',
        ),
      );
      if (!hasOpacityMarker(node)) {
        findings.push(
          warning(
            'duotone-fill-without-opacity',
            concept.name,
            'Fill secondary layer without an opacity marker is invisible next to its primary repaint',
            'duotone',
          ),
        );
      }
    } else {
      if (node.attrs['fill'] !== undefined && node.attrs['fill'] !== 'none') {
        findings.push(
          diagnostic(
            'duotone-dim-filled',
            concept.name,
            'Dim secondary detail must stay unfilled (fill absent or "none")',
            'duotone',
          ),
        );
      }
      if (!hasOpacityMarker(node)) {
        findings.push(
          diagnostic(
            'duotone-dim-without-opacity',
            concept.name,
            'Dim secondary detail requires an independent opacity marker',
            'duotone',
          ),
        );
      }
      const key = geometryKey(node);
      const twin = flat.some(
        (other) =>
          other !== node &&
          (other.semantics === undefined ||
            other.semantics.role === 'primary') &&
          geometryKey(other) === key,
      );
      if (twin) {
        findings.push(
          warning(
            'duotone-dim-primary-twin',
            concept.name,
            'Dim secondary detail repainted at full opacity hides the dim layer; confirm the intent',
            'duotone',
          ),
        );
      }
    }
  });
  return findings;
}

/**
 * Fixed human-evaluation criteria (Icon Design Standard §10.2). Automated
 * validation never replaces artistic approval; these diagnostics mark what
 * only human review can decide.
 */
const HUMAN_REVIEW_CRITERIA = [
  [
    'human-review-identity',
    'Identity reads as Solaris under Refined Precision.',
  ],
  ['human-review-recognition', 'Immediate semantic recognition at 16px.'],
  [
    'human-review-balance',
    'Optical balance and visual weight across the family, measured from rendered output, never from coordinates.',
  ],
  [
    'human-review-proportions',
    'Proportions against the 20x20 optical reference area.',
  ],
  [
    'human-review-curves',
    'Curve quality: arcs, shoulders, skirts, and cusps without kinks or flat spots.',
  ],
  [
    'human-review-voids',
    'Negative spaces intentional and clean at every size.',
  ],
  [
    'human-review-coherence',
    'Coherence across shipped variants of the same concept.',
  ],
  [
    'human-review-context',
    'Integration with real interfaces, modes, and densities; clarity at 12-48px from rendered output.',
  ],
];

/**
 * Any finding — error, warning, or human-review — requires a human decision
 * before merge. `errors.length === 0` is never an approval: warnings need a
 * documented judgment and human-review criteria need real evaluation.
 *
 * @param {IconDiagnostic[]} findings
 * @returns {boolean}
 */
export function requiresHumanDecision(findings) {
  return findings.length > 0;
}

/**
 * @param {IconConcept} concept
 * @returns {IconDiagnostic[]}
 */
export function checkNewContribution(concept) {
  /** @type {IconDiagnostic[]} */
  const findings = [
    ...checkIdentifier(concept),
    ...checkOutlineRoot(concept),
    ...checkDuotoneSemantics(concept),
  ];
  for (const [rule, criterion] of HUMAN_REVIEW_CRITERIA) {
    findings.push({
      severity: 'human-review',
      rule,
      concept: concept.name,
      detail: `Human evaluation required (Icon Design Standard §10.2): ${criterion}`,
    });
  }
  return findings;
}
