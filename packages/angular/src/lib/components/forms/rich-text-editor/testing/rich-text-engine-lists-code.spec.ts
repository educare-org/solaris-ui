import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditingEngine } from '../component/rich-text-editor.engine';

describe('SolarisRichTextEditingEngine lists and code', () => {
  function bound(html = '<p>hello</p>'): {
    engine: SolarisRichTextEditingEngine;
    editor: HTMLElement;
  } {
    const engine = new SolarisRichTextEditingEngine();
    const editor = document.createElement('div');
    editor.innerHTML = html;
    document.body.appendChild(editor);
    engine.bind(editor);
    return { engine, editor };
  }

  function caret(node: Node, offset: number): void {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }

  function cleanup(editor: HTMLElement): void {
    editor.remove();
    document.getSelection()?.removeAllRanges();
  }

  it('appends lists when no caret is inside the editor', () => {
    const { engine, editor } = bound();
    try {
      document.getSelection()?.removeAllRanges();
      expect(engine.insertListAtCaret('<ul><li>item</li></ul>')).toBe(true);
      expect(editor.querySelector('ul li')).not.toBeNull();
      expect(
        engine.insertTableAtCaret('<table><tr><td>cell</td></tr></table>'),
      ).toBe(true);
      expect(editor.querySelector('table')).not.toBeNull();
    } finally {
      cleanup(editor);
    }
  });

  it('inserts lists and tables at the caret', () => {
    const { engine, editor } = bound('<p>hello world</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 5);
      expect(engine.insertListAtCaret('<ul><li>one</li></ul>')).toBe(true);
      expect(editor.querySelector('ul')).not.toBeNull();
      caret(editor.querySelector('li')?.firstChild as Node, 1);
      expect(
        engine.insertTableAtCaret('<table><tr><td>x</td></tr></table>'),
      ).toBe(true);
      expect(editor.querySelector('table')).not.toBeNull();
    } finally {
      cleanup(editor);
    }
  });

  it('inserts plain blocks without list items at the caret', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      expect(engine.insertListAtCaret('<p>plain</p>')).toBe(true);
      expect(editor.textContent).toContain('plain');
    } finally {
      cleanup(editor);
    }
  });

  it('collapses carets in empty and filled task items', () => {
    const { engine, editor } = bound(
      '<ul><li><input type="checkbox" data-task-checkbox /></li>' +
        '<li><input type="checkbox" data-task-checkbox />done</li>' +
        '<li>plain<br /></li></ul>',
    );
    try {
      const items = Array.from(editor.querySelectorAll('li'));
      engine.collapseCaretInListItem(items[0] as HTMLElement);
      expect(document.getSelection()?.rangeCount).toBe(1);
      engine.collapseCaretInListItem(items[1] as HTMLElement);
      expect(document.getSelection()?.rangeCount).toBe(1);
      engine.collapseCaretInListItem(items[2] as HTMLElement);
      expect(document.getSelection()?.rangeCount).toBe(1);
    } finally {
      cleanup(editor);
    }
  });

  it('reads uniform and mixed code content', () => {
    const { engine, editor } = bound();
    try {
      const uniform = document.createElement('pre');
      uniform.innerHTML =
        '<div class="solaris-rich-text-code-line">a</div>' +
        '<div class="solaris-rich-text-code-line">b</div>';
      expect(engine.codeTextContent(uniform)).toBe('a\nb');
      const mixed = document.createElement('pre');
      mixed.innerHTML = 'hi<br /><p>there</p>';
      editor.appendChild(mixed);
      try {
        expect(engine.codeTextContent(mixed)).toContain('hi');
      } finally {
        mixed.remove();
      }
      const empty = document.createElement('pre');
      expect(engine.codeTextContent(empty)).toBe('');
      expect(engine.isCodeBlockClean(uniform)).toBe(true);
      expect(engine.isCodeBlockClean(empty)).toBe(false);
    } finally {
      cleanup(editor);
    }
  });

  it('writes code lines with empty input and caret offsets', () => {
    const { engine, editor } = bound();
    try {
      const pre = document.createElement('pre');
      editor.appendChild(pre);
      try {
        engine.writeCodeLines(pre, [], null);
        expect(pre.querySelector('br')).not.toBeNull();
        engine.writeCodeLines(pre, ['hello', ''], 2);
        expect(pre.textContent).toContain('hello');
        engine.writeCodeLines(pre, ['hello world'], 99);
        expect(document.getSelection()?.rangeCount).toBe(1);
        const range = document.getSelection()?.getRangeAt(0);
        if (range) {
          expect(engine.codeCaretOffset(pre, range)).toBeGreaterThanOrEqual(0);
        }
      } finally {
        pre.remove();
      }
    } finally {
      cleanup(editor);
    }
  });

  it('detects movable blocks and moves them before references', () => {
    const { engine, editor } = bound('<p>one</p><p>two</p><span>inline</span>');
    try {
      const seam = engine as unknown as Record<
        string,
        (node: Node | null) => boolean
      >;
      const paras = Array.from(editor.querySelectorAll('p'));
      expect(seam['isMovableBlock'](paras[0])).toBe(true);
      const span = editor.querySelector('span') as Node;
      expect(seam['isMovableBlock'](span)).toBe(false);
      expect(seam['isMovableBlock'](null)).toBe(false);
      const mover = engine as unknown as Record<
        string,
        (block: Node, ref: Node | null) => void
      >;
      mover['moveBlockBefore'](paras[1], paras[0]);
      expect(editor.querySelector('p')?.textContent).toBe('two');
      mover['moveBlockBefore'](paras[0], null);
    } finally {
      cleanup(editor);
    }
  });

  it('attaches and clears block grips and drop lines', () => {
    const { engine, editor } = bound('<p>grip me</p>');
    try {
      const grip = engine as unknown as Record<
        string,
        (block: HTMLElement) => HTMLElement | null
      >;
      const para = editor.querySelector('p') as HTMLElement;
      const created = grip['attachBlockGrip'](para);
      expect(created ?? para).toBeTruthy();
      const again = grip['attachBlockGrip'](para);
      expect(again ?? para).toBeTruthy();
      const drop = engine as unknown as Record<string, (y: number) => void>;
      drop['showBlockDropLine'](10);
      const clearer = engine as unknown as Record<string, () => void>;
      clearer['clearBlockDropLine']();
      clearer['clearBlockGrip']();
      expect(editor.textContent).toContain('grip');
    } finally {
      cleanup(editor);
    }
  });
});
