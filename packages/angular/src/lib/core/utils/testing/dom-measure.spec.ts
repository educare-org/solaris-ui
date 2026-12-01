import { describe, expect, it } from 'vitest';

import {
  measureAvailableWidth,
  measureOptionsContentWidth,
} from '../dom-measure';

function withClientWidth(element: HTMLElement, width: number): void {
  Object.defineProperty(element, 'clientWidth', {
    value: width,
    configurable: true,
  });
}

describe('dom-measure', () => {
  describe('measureOptionsContentWidth', () => {
    it('measures and removes the offscreen clone', () => {
      const list = document.createElement('ul');
      const item = document.createElement('li');
      item.setAttribute('id', 'opt-1');
      const label = document.createElement('span');
      label.setAttribute('id', 'lbl-1');
      label.className = 'solaris-option__label-text';
      label.textContent = 'Administrador';
      item.appendChild(label);
      list.appendChild(item);
      document.body.appendChild(list);
      const before = document.body.childElementCount;
      try {
        expect(typeof measureOptionsContentWidth(list)).toBe('number');
        expect(document.body.childElementCount).toBe(before);
      } finally {
        list.remove();
      }
    });

    it('keeps the source list untouched', () => {
      const list = document.createElement('ul');
      const label = document.createElement('span');
      label.setAttribute('id', 'lbl-2');
      label.className = 'solaris-option__label-text';
      label.textContent = 'Quarterly';
      list.appendChild(label);
      document.body.appendChild(list);
      try {
        measureOptionsContentWidth(list);
        expect(list.querySelector('#lbl-2')).not.toBeNull();
        expect(
          (list.querySelector('.solaris-option__label-text') as HTMLElement)
            .style.whiteSpace,
        ).toBe('');
      } finally {
        list.remove();
      }
    });
  });

  describe('measureAvailableWidth', () => {
    it('returns zero without ancestors', () => {
      expect(measureAvailableWidth(document.createElement('div'))).toBe(0);
    });

    it('returns zero when no ancestor reports width', () => {
      const outer = document.createElement('div');
      const host = document.createElement('div');
      outer.appendChild(host);
      document.body.appendChild(outer);
      try {
        expect(measureAvailableWidth(host)).toBe(0);
      } finally {
        outer.remove();
      }
    });

    it('uses the narrowest ancestor content width', () => {
      const outer = document.createElement('div');
      outer.style.paddingLeft = '10px';
      outer.style.paddingRight = '10px';
      withClientWidth(outer, 200);
      const inner = document.createElement('div');
      withClientWidth(inner, 100);
      const host = document.createElement('div');
      inner.appendChild(host);
      outer.appendChild(inner);
      document.body.appendChild(outer);
      try {
        expect(measureAvailableWidth(host)).toBe(100);
      } finally {
        outer.remove();
      }
    });

    it('ignores ancestors without usable content width', () => {
      const outer = document.createElement('div');
      outer.style.paddingLeft = '15px';
      outer.style.paddingRight = '15px';
      withClientWidth(outer, 20);
      const host = document.createElement('div');
      outer.appendChild(host);
      document.body.appendChild(outer);
      try {
        expect(measureAvailableWidth(host)).toBe(0);
      } finally {
        outer.remove();
      }
    });

    it('stops after eight ancestors', () => {
      let leaf = document.createElement('div');
      const root = document.createElement('div');
      let current = root;
      for (let i = 0; i < 10; i += 1) {
        const next = document.createElement('div');
        withClientWidth(next, i < 2 ? 10 : 100);
        current.appendChild(next);
        current = next;
      }
      const host = document.createElement('div');
      current.appendChild(host);
      leaf = root;
      document.body.appendChild(leaf);
      try {
        expect(measureAvailableWidth(host)).toBe(100);
      } finally {
        leaf.remove();
      }
    });
  });
});
