import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditingEngine } from '../component/rich-text-editor.engine';

describe('SolarisRichTextEditingEngine figures and ranges', () => {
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

  it('splits blocks when inserting figures', () => {
    const { engine, editor } = bound('<p>hello world</p>');
    try {
      const text = editor.querySelector('p')?.firstChild as Node;
      caret(text, 5);
      expect(
        engine.insertFigureAtCaret(
          '<figure data-image><img src="https://example.com/a.png" alt="A" /></figure>',
        ),
      ).toBe(true);
      expect(editor.querySelector('figure[data-image]')).not.toBeNull();
    } finally {
      editor.remove();
    }
  });

  it('appends figures without a usable caret', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      document.getSelection()?.removeAllRanges();
      expect(engine.insertFigureAtCaret('<p>appended</p>')).toBe(true);
      expect(editor.innerHTML).toContain('appended');
    } finally {
      editor.remove();
    }
  });

  it('falls back to plain insertion outside splittable blocks', () => {
    const { engine, editor } = bound('<div>bare</div>');
    try {
      const text = editor.querySelector('div')?.firstChild as Node;
      caret(text, 2);
      expect(engine.insertFigureAtCaret('<p>plain</p>')).toBe(true);
    } finally {
      editor.remove();
    }
  });

  it('restores carets on element nodes', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const paragraph = editor.querySelector('p') as Node;
      engine.restoreCaretToNode(paragraph, 99);
      expect(document.getSelection()?.getRangeAt(0).startOffset).toBe(1);
    } finally {
      editor.remove();
    }
  });

  it('reads ranges from the remembered selection', () => {
    const { engine, editor } = bound(
      '<p><a href="https://example.com">Example</a></p>',
    );
    try {
      const link = editor.querySelector('a')?.firstChild as Node;
      caret(link, 0);
      engine.rememberSelection();
      document.getSelection()?.removeAllRanges();
      expect(engine.findLinkAtCaret()).toEqual({
        href: 'https://example.com',
        text: 'Example',
      });
      expect(engine.readSelectedText()).toBe('');
    } finally {
      editor.remove();
    }
  });

  it('anchors elements directly', () => {
    const { engine, editor } = bound('<p>hello</p>');
    try {
      const paragraph = editor.querySelector('p') as Element;
      caret(paragraph, 0);
      expect(engine.selectionAnchorElement()).toBe(paragraph);
    } finally {
      editor.remove();
    }
  });

  it('exits elements and collapses the caret', () => {
    const { engine, editor } = bound('<p>hello</p><p>world</p>');
    try {
      const first = editor.querySelector('p') as Element;
      engine.exitElement(first);
      const range = document.getSelection()?.getRangeAt(0);
      expect(range?.startContainer).toBe(editor);
    } finally {
      editor.remove();
    }
  });
});
