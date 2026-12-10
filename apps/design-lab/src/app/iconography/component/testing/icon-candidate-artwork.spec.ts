import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { CandidateArtwork } from '../../model/icon-candidate.model';
import { IconCandidateArtwork } from '../icon-candidate-artwork';

const DIM_ARTWORK: CandidateArtwork = {
  fileStroke: 1.75,
  primary: [
    {
      tag: 'polyline',
      attrs: { points: '7 10 12 15 17 10' },
      children: [],
    },
  ],
  secondary: [
    {
      tag: 'path',
      attrs: {
        d: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4',
        fill: 'none',
      },
      children: [],
    },
  ],
  ordered: [],
};

function dimArtwork(): CandidateArtwork {
  return {
    ...DIM_ARTWORK,
    ordered: [
      { node: DIM_ARTWORK.secondary[0], secondary: true, dim: true },
      { node: DIM_ARTWORK.primary[0], secondary: false, dim: false },
    ],
  };
}

describe('IconCandidateArtwork', () => {
  let fixture: ComponentFixture<IconCandidateArtwork>;
  let root: HTMLElement;

  async function createArtwork(inputs: {
    duotoneMode?: 'mono' | 'bicolor';
    secondaryColor?: string;
    secondaryOpacity?: number;
  }): Promise<void> {
    fixture = TestBed.createComponent(IconCandidateArtwork);
    fixture.componentRef.setInput('artwork', dimArtwork());
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.componentRef.setInput('size', 24);
    fixture.componentRef.setInput('strokeWidth', 1.75);
    fixture.componentRef.setInput('duotoneMode', inputs.duotoneMode ?? 'mono');
    fixture.componentRef.setInput(
      'secondaryColor',
      inputs.secondaryColor ?? '#2956de',
    );
    fixture.componentRef.setInput(
      'secondaryOpacity',
      inputs.secondaryOpacity ?? 0.2,
    );
    fixture.detectChanges();
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconCandidateArtwork],
    }).compileComponents();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('paints dimmed-stroke secondaries in file order with opacity control', () => {
    return createArtwork({}).then(() => {
      const svg = root.querySelector('svg');
      expect(svg).not.toBeNull();
      const layers = Array.from(svg?.children ?? []);
      expect(layers[0]?.tagName.toLowerCase()).toBe('g');
      expect(layers[0]?.getAttribute('fill')).toBe('none');
      expect(layers[0]?.getAttribute('stroke')).toBe('currentColor');
      expect(layers[0]?.getAttribute('opacity')).toBe('0.2');
      expect(layers[1]?.tagName.toLowerCase()).toBe('polyline');
    });
  });

  it('applies the independent secondary color to dimmed strokes in bicolor', () => {
    return createArtwork({
      duotoneMode: 'bicolor',
      secondaryColor: '#7848d6',
      secondaryOpacity: 0.3,
    }).then(() => {
      const layer = root.querySelector('svg > g');
      expect(layer?.getAttribute('stroke')).toBe('#7848d6');
      expect(layer?.getAttribute('opacity')).toBe('0.3');
    });
  });
});
