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

export function deepFreezeRenderConcept<T>(concept: T): T {
  const seen = new Set<object>();
  const freeze = (value: unknown): void => {
    if (!isFreezable(value) || seen.has(value)) return;
    // Exception: shared frozen concepts are reused across injectors and
    // component instances; skipping their traversal avoids re-walking the
    // full collection for every icon instance. A frozen parent implies
    // frozen children because this helper always freezes bottom-up.
    if (Object.isFrozen(value)) return;
    seen.add(value);
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  };
  freeze(concept);
  return concept;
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
    this.concepts.set(concept.name, deepFreezeRenderConcept(concept));
    return true;
  }
}
