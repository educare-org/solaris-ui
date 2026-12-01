import { describe, expect, it, vi } from 'vitest';

import { SolarisRichTextEditingEngine } from '../component/rich-text-editor.engine';

describe('SolarisRichTextEditingEngine branches', () => {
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

  it('handles unbound editors and empty selections', () => {
    const engine = new SolarisRichTextEditingEngine();
    expect(engine.selectionAnchorElement()).toBeNull();
    expect(engine.findLinkAtCaret()).toBeNull();
    expect(engine.readSelectedText()).toBe('');
    const host = document.createElement('div');
    host.innerHTML = '<p>anchor</p>';
    document.body.appendChild(host);
    try {
      engine.collapseAfter(host.querySelector('p') as Node);
    } finally {
      host.remove();
    }
    document.getSelection()?.removeAllRanges();
    engine.rememberSelection();
    expect(engine.restoreSelection()).toBe(false);
    engine.bind(null);
    expect(engine.insertHtmlAtCaret('<p>x</p>')).toBe(false);
    expect(engine.insertFigureAtCaret('<p>x</p>')).toBe(false);
    expect(engine.insertCaretMarker('<p>x</p>')).toBe(false);
  });

  it('survives selection read and remember failures', () => {
    const { engine, editor } = bound();
    const original = document.getSelection;
    try {
      document.getSelection = (() => {
        throw new Error('no selection');
      }) as typeof document.getSelection;
      expect(engine.selectionInEditor()).toBeNull();
      engine.rememberSelection();
      expect(engine.restoreSelection()).toBe(false);
    } finally {
      document.getSelection = original;
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('restores carets on element nodes and exits detached elements', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const paragraph = editor.querySelector('p') as Element;
      engine.restoreCaretToNode(paragraph, 99);
      expect(document.getSelection()?.rangeCount).toBe(1);
      const detached = document.createElement('span');
      detached.textContent = 'detached';
      editor.appendChild(detached);
      engine.exitElement(detached);
      engine.restoreCaretToNode(paragraph.firstChild as Node, 1);
      const failing = document.createElement('p');
      const original = document.getSelection;
      try {
        document.getSelection = (() =>
          null) as unknown as typeof document.getSelection;
        engine.collapseAfter(failing);
        engine.restoreCaretToNode(paragraph, 0);
      } finally {
        document.getSelection = original;
      }
      expect(editor.textContent).toContain('hello');
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('falls back to append when caret is outside the editor', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      document.getSelection()?.removeAllRanges();
      expect(engine.insertHtmlAtCaret('<p>tail</p>')).toBe(true);
      const outside = document.createElement('p');
      outside.textContent = 'outside';
      document.body.appendChild(outside);
      try {
        caret(outside.firstChild as Node, 1);
        expect(engine.insertHtmlAtCaret('<p>tail</p>')).toBe(true);
        expect(engine.insertFigureAtCaret('<figure>img</figure>')).toBe(true);
        expect(engine.insertCaretMarker('<span>x</span>')).toBe(true);
      } finally {
        outside.remove();
      }
      expect(editor.innerHTML).toContain('tail');
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('rejects markers outside the editor and empty fragments', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      document.getSelection()?.removeAllRanges();
      expect(engine.insertCaretMarker('')).toBe(true);
      const outside = document.createElement('p');
      outside.textContent = 'outside';
      document.body.appendChild(outside);
      try {
        caret(outside.firstChild as Node, 1);
        expect(engine.insertCaretMarker('')).toBe(true);
      } finally {
        outside.remove();
      }
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('inserts figures inside blocks with visible and empty tails', () => {
    const { engine, editor } = bound(
      '<p>hello world</p><blockquote>quote</blockquote>',
    );
    try {
      const first = editor.querySelector('p')?.firstChild as Node;
      caret(first, 5);
      expect(engine.insertFigureAtCaret('<figure>one</figure>')).toBe(true);
      const quote = editor.querySelector('blockquote')?.firstChild as Node;
      caret(quote, 2);
      expect(engine.insertFigureAtCaret('<figure>two</figure>')).toBe(true);
      document.getSelection()?.removeAllRanges();
      expect(engine.insertFigureAtCaret('<figure>tail</figure>')).toBe(true);
      expect(editor.innerHTML).toContain('figure');
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('recovers from insert failures by appending', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      vi.stubGlobal('console', { ...console, warn: () => undefined });
      const original = Range.prototype.deleteContents;
      try {
        Range.prototype.deleteContents = (() => {
          throw new Error('locked');
        }) as typeof Range.prototype.deleteContents;
        expect(engine.insertHtmlAtCaret('<em>!</em>')).toBe(true);
        expect(engine.insertFigureAtCaret('<figure>f</figure>')).toBe(true);
      } finally {
        Range.prototype.deleteContents = original;
        vi.unstubAllGlobals();
      }
      expect(editor.innerHTML).toContain('hello');
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });

  it('reads link ranges from remembered selections', () => {
    const { engine, editor } = bound('<p>plain text</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      engine.rememberSelection();
      document.getSelection()?.removeAllRanges();
      expect(engine.readSelectedText()).toBe('');
      expect(engine.findLinkAtCaret()).toBeNull();
    } finally {
      editor.remove();
      document.getSelection()?.removeAllRanges();
    }
  });
});
