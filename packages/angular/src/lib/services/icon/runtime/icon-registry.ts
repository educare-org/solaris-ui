const NAME_RE = /^[a-z0-9-]+$/;

export interface SolarisIconRegistryConcept {
  readonly name: string;
  readonly availability: { readonly outline: 'dedicated' };
  readonly artworks: { readonly outline?: unknown };
}

function isFreezable(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype)
  );
}

function deepFreezeValue(value: unknown, seen: Set<object>): void {
  if (!isFreezable(value) || seen.has(value)) return;
  seen.add(value);
  for (const child of Object.values(value)) deepFreezeValue(child, seen);
  Object.freeze(value);
}

/**
 * Deeply freezes a caller-owned concept in place. Prefer
 * {@link prepareRenderConcept} for externally supplied concepts: it shares
 * already-prepared definitions and defensively copies the rest, so the
 * caller's objects are never frozen.
 */
export function deepFreezeRenderConcept<T>(concept: T): T {
  deepFreezeValue(concept, new Set());
  return concept;
}

const preparedConcepts = new WeakSet<object>();

/**
 * Reports whether a concept was prepared by {@link prepareRenderConcept} and
 * is therefore safe to share by reference without further copying.
 */
export function isPreparedRenderConcept(concept: unknown): boolean {
  return (
    typeof concept === 'object' &&
    concept !== null &&
    preparedConcepts.has(concept)
  );
}

/**
 * Returns a deeply frozen concept that the registry and providers may store
 * and share by reference. Already-prepared concepts are returned as-is
 * (no defensive copy); anything else is cloned with `structuredClone` and
 * then frozen, leaving the caller's object untouched. Only plain,
 * structured-cloneable data is supported.
 */
export function prepareRenderConcept<T>(concept: T): T {
  if (isPreparedRenderConcept(concept)) return concept;
  const copy = structuredClone(concept);
  deepFreezeValue(copy, new Set());
  if (typeof copy === 'object' && copy !== null) preparedConcepts.add(copy);
  return copy;
}

export class SolarisIconRenderRegistry<
  TConcept extends SolarisIconRegistryConcept,
> {
  private readonly concepts = new Map<string, TConcept>();

  constructor(initial?: readonly TConcept[]) {
    if (initial) {
      for (const concept of initial) {
        this.register(concept);
      }
    }
  }

  has(name: string): boolean {
    return this.concepts.has(name);
  }

  get(name: string): TConcept | undefined {
    return this.concepts.get(name);
  }

  get size(): number {
    return this.concepts.size;
  }

  names(): string[] {
    return [...this.concepts.keys()];
  }

  register(concept: TConcept): boolean {
    if (!concept || !NAME_RE.test(concept.name)) return false;
    if (this.concepts.has(concept.name)) return false;
    const availability = concept.availability as {
      readonly [key: string]: unknown;
    };
    if (availability['outline'] !== 'dedicated') return false;
    if (
      availability['solid'] !== 'dedicated' &&
      availability['solid'] !== 'absent'
    )
      return false;
    if (
      availability['duotone'] !== 'dedicated' &&
      availability['duotone'] !== 'absent'
    )
      return false;
    const artworks = concept.artworks as { readonly [key: string]: unknown };
    if (artworks['outline'] === undefined) return false;
    if (
      (availability['solid'] === 'dedicated') !==
      (artworks['solid'] !== undefined)
    )
      return false;
    if (
      (availability['duotone'] === 'dedicated') !==
      (artworks['duotone'] !== undefined)
    )
      return false;
    let prepared: TConcept;
    try {
      prepared = prepareRenderConcept(concept);
    } catch {
      // Exception: fail-closed-registry — uncloneable input is rejected like any other invalid definition.
      return false;
    }
    this.concepts.set(concept.name, prepared);
    return true;
  }
}
