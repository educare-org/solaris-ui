import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditingEngine } from '../component/rich-text-editor.engine';

describe('SolarisRichTextEditingEngine', () => {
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

  it('reads selections only inside the editor', () => {
    const { engine, editor } = bound();
    try {
      expect(engine.selectionInEditor()).toBeNull();
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      expect(engine.selectionInEditor()).not.toBeNull();
      expect(engine.selectionAnchorElement()).not.toBeNull();
      const outside = document.createElement('p');
      outside.textContent = 'out';
      document.body.appendChild(outside);
      try {
        caret(outside.firstChild as Node, 1);
        expect(engine.selectionInEditor()).toBeNull();
      } finally {
        outside.remove();
      }
    } finally {
      editor.remove();
    }
  });

  it('returns null without a bound editor', () => {
    const engine = new SolarisRichTextEditingEngine();
    expect(engine.selectionInEditor()).toBeNull();
    expect(engine.selectionAnchorElement()).toBeNull();
    expect(engine.restoreSelection()).toBe(false);
    expect(engine.insertHtmlAtCaret('<p>x</p>')).toBe(false);
    expect(engine.insertCaretMarker('<p>x</p>')).toBe(false);
  });

  it('remembers and restores selections', () => {
    const { engine, editor } = bound();
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      engine.rememberSelection();
      document.getSelection()?.removeAllRanges();
      expect(engine.restoreSelection()).toBe(true);
      expect(engine.selectionInEditor()).not.toBeNull();
    } finally {
      editor.remove();
    }
  });

  it('finds links and reads selected text', () => {
    const { engine, editor } = bound(
      '<p><a href="https://example.com">Example</a> tail</p>',
    );
    try {
      const link = editor.querySelector('a')?.firstChild as Node;
      const range = document.createRange();
      range.setStart(link, 1);
      range.setEnd(link, 4);
      document.getSelection()?.removeAllRanges();
      document.getSelection()?.addRange(range);
      expect(engine.findLinkAtCaret()).toEqual({
        href: 'https://example.com',
        text: 'Example',
      });
      expect(engine.readSelectedText()).toBe('xam');
      document.getSelection()?.removeAllRanges();
      expect(engine.findLinkAtCaret()).toBeNull();
      expect(engine.readSelectedText()).toBe('');
    } finally {
      editor.remove();
    }
  });

  it('restores carets and exits elements', () => {
    const { engine, editor } = bound('<p>hello</p><p>world</p>');
    try {
      const first = editor.querySelectorAll('p')[0];
      engine.restoreCaretToNode(first, 99);
      engine.restoreCaretToNode(first.firstChild as Node, 1);
      expect(document.getSelection()?.getRangeAt(0).startOffset).toBe(1);
      engine.exitElement(first);
      expect(editor.textContent).toContain('hello');
    } finally {
      editor.remove();
    }
  });

  it('inserts html at the caret or appends', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 5);
      expect(engine.insertHtmlAtCaret('<strong>!</strong>')).toBe(true);
      expect(editor.innerHTML).toContain('<strong>!</strong>');
      document.getSelection()?.removeAllRanges();
      expect(engine.insertHtmlAtCaret('<em>tail</em>')).toBe(true);
      expect(editor.innerHTML).toContain('<em>tail</em>');
    } finally {
      editor.remove();
    }
  });

  it('inserts caret markers with and without selections', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 2);
      expect(engine.insertCaretMarker('<span>\u200b</span>')).toBe(true);
      document.getSelection()?.removeAllRanges();
      expect(engine.insertCaretMarker('<span>plain</span>')).toBe(true);
      expect(engine.insertCaretMarker('')).toBe(true);
    } finally {
      editor.remove();
    }
  });

  it('collapses the caret after nodes', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const paragraph = editor.querySelector('p') as Node;
      engine.collapseAfter(paragraph);
      const range = document.getSelection()?.getRangeAt(0);
      expect(range?.startContainer).toBe(editor);
    } finally {
      editor.remove();
    }
  });
});
