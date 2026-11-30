describe('rich-text-editor content shell', () => {
  let shell = '';

  beforeAll(async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const here = resolve(
      process.cwd(),
      'packages/angular/src/lib/components/forms/rich-text-editor/testing',
    );
    shell = readFileSync(
      resolve(here, '../../../../../styles/_rich-text-editor.scss'),
      'utf8',
    );
  });

  it('keeps list markers beside left-floated images', () => {
    for (const list of ['ul', 'ol']) {
      expect(shell).toContain(
        `.solaris-rich-text-editor-area figure[data-align='start-wrap'] ~ ${list}`,
      );
    }
    expect(shell).toContain('display: flow-root;');
  });

  it('aligns ordered numbers with bullet markers in the same gutter', () => {
    expect(shell).toContain('.solaris-rich-text-editor-area ol > li::marker');
    expect(shell).not.toContain('ol > li::before');
  });

  it('keeps list gutters symmetric on both sides', () => {
    expect(shell).toContain(
      'padding-right: var(--solaris-rich-text-list-padding-inline)',
    );
    expect(shell).toContain(
      '--solaris-rich-text-list-padding-inline: var(--solaris-spacing-9)',
    );
    expect(shell).toContain(
      'padding-right: var(--solaris-rich-text-task-list-padding)',
    );
    expect(shell).toContain(
      '--solaris-rich-text-task-list-padding: var(--solaris-spacing-2)',
    );
  });

  it('animates the drag grip entrance with motion and opacity tokens', () => {
    expect(shell).toContain('@keyframes solaris-block-grip-enter');
    expect(shell).toContain('animation: solaris-block-grip-enter');
    expect(shell).toContain('var(--solaris-motion-duration-normal)');
    expect(shell).toContain('var(--solaris-motion-easing-decelerate)');
    expect(shell).toContain('var(--solaris-motion-translate-sm)');
    expect(shell).toContain('var(--solaris-opacity-0)');
    expect(shell).toContain('var(--solaris-opacity-50)');
    expect(shell).toContain('var(--solaris-opacity-100)');
  });

  it('keeps the content shell free of raw motion values and fallbacks', () => {
    expect(shell).not.toContain('120ms');
    expect(shell).not.toContain('radius-pill');
    expect(shell).not.toContain('opacity: 0.45');
    expect(shell).not.toContain('border-width-md,');
    expect(shell).not.toContain('easing-standard,');
  });

  it('floats the drag grip outside the text flow with a grab cursor', () => {
    expect(shell).toContain('.solaris-block-grip');
    expect(shell).toContain('cursor: grab');
    expect(shell).toContain('position: absolute');
  });

  it('keeps the drop line absolutely positioned inside the editor', () => {
    expect(shell).toContain('div:not(.solaris-block-drop-line)');
    expect(shell).toContain('.solaris-block-drop-line');
  });

  it('reserves a symmetric grip gutter without shifting text', () => {
    expect(shell).toContain(
      ".solaris-rich-text-editor:not([data-variant='composer'])",
    );
    expect(shell).toContain('padding-left: calc(');
    expect(shell).toContain('padding-right: calc(');
    expect(shell).toContain('--solaris-rich-text-grip-gutter');
    expect(shell).toContain(
      '--solaris-rich-text-grip-gutter: var(--solaris-spacing-7)',
    );
  });

  it('keeps the grip gutter reserved when the editor is empty', () => {
    expect(shell).not.toContain('.solaris-rich-text-editor-area[data-empty]');
  });

  it('renders the code grip in the editor gutter instead of inside pre', () => {
    expect(shell).toContain('.solaris-block-grip--detached');
  });

  it('styles quotes with serif italic, quote marks and a tertiary bar', () => {
    expect(shell).toContain('font-family: var(--solaris-font-family-serif);');
    expect(shell).toContain('font-style: italic;');
    expect(shell).toContain('content: open-quote;');
    expect(shell).toContain(
      'margin-left: var(--solaris-rich-text-quote-margin)',
    );
    expect(shell).toContain(
      '--solaris-rich-text-quote-margin: var(--solaris-spacing-6)',
    );
    expect(shell).toContain(
      'border-left: var(--solaris-border-width-lg) solid',
    );
  });

  it('keeps quote links in the primary color', () => {
    expect(shell).toContain('.solaris-rich-text-editor-area blockquote a');
  });

  it('hides the opening mark on empty first lines', () => {
    expect(shell).toContain('blockquote[data-hide-open]::before');
  });
});
