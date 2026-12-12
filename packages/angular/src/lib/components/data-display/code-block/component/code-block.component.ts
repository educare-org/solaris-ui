import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { SolarisIconComponent } from '../../../icon';
import { SolarisVisuallyHiddenDirective } from '../../../../services/accessibility';
import { SolarisIconRegistryService } from '../../../../services/icon';
import {
  SolarisSegmentedControlComponent,
  SolarisSegmentedItemComponent,
} from '../../../navigation/segmented-control';
import { SolarisThemeService } from '../../../../services/theme';
import { SolarisTranslateService } from '../../../../services/translation';
import { SOLARIS_CODE_HIGHLIGHTER } from '../model/code-block.tokens';
import type {
  SolarisCodeBlockAppearance,
  SolarisCodeBlockCommand,
  SolarisCodeBlockDensity,
  SolarisCodeBlockLanguage,
  SolarisCodeBlockLayout,
  SolarisCodeBlockRadius,
  SolarisCodeBlockResolvedCommand,
  SolarisCodeBlockSize,
  SolarisCodeBlockVariant,
  SolarisCodeHighlightContext,
  SolarisCodeHighlightResult,
} from '../model/code-block.types';
import {
  countLines,
  createFallbackHighlight,
  createHighlightContext,
  DEFAULT_CODE_HIGHLIGHTER,
  getLanguageBadgeText,
  getLanguageDisplayLabel,
  isPromiseLike,
  normalizeCodeBlockLanguage,
} from '../runtime/code-block-highlighting';
import {
  DEFAULT_CODE_BLOCK_COLLAPSED_LINES,
  DEFAULT_CODE_BLOCK_COPIED_DURATION,
} from '../model/code-block.defaults';
import {
  isActivationKey,
  normalizeAppearance,
  normalizeLayout,
  normalizeMinOneInt,
  normalizePositiveInt,
  normalizeRadius,
  normalizeSize,
  normalizeVariant,
  resolveSelectedCommandId,
  runHighlight,
} from '../helper/code-block.functions';

import { provideSolarisIconSet } from '../../../../services/icon/provider/provide-solaris-icon-set';
import {
  SOLARIS_CODE_BLOCK_ICONS,
  SOLARIS_CODE_BLOCK_LANGUAGE_ICONS,
} from '@educarehq/solaris-ui/icons';
import { SOLARIS_ICON_DEFINITIONS } from '../../../../services/icon/token/solaris-icon-definitions.tokens';

let nextCodeBlockId = 0;

const VIEWPORT_ANIMATING_CLASS = 'solaris-code-block__viewport--animating';
const CONTENT_SWAP_CLASS = 'solaris-code-block__pre--swap';

@Component({
  selector: 'solaris-code-block',
  standalone: true,
  providers: [
    provideSolarisIconSet(SOLARIS_CODE_BLOCK_ICONS),
    provideSolarisIconSet(SOLARIS_CODE_BLOCK_LANGUAGE_ICONS),
  ],
  imports: [
    SolarisIconComponent,
    SolarisSegmentedControlComponent,
    SolarisSegmentedItemComponent,
    SolarisVisuallyHiddenDirective,
  ],
  templateUrl: './code-block.component.html',
  styleUrls: ['./code-block.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'solaris-code-block',
    '[attr.data-size]': 'size()',
    '[attr.data-layout]': 'layout()',
    '[attr.data-radius]': 'radius()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-appearance]': 'appearance()',
    '[attr.data-density]': 'effectiveDensity()',
    '[attr.data-empty]': 'isEmpty() ? "true" : "false"',
    '[attr.data-expanded]': 'resolvedExpanded() ? "true" : "false"',
    '[attr.data-editing]': 'isEditing() ? "true" : "false"',
    '[style.--solaris-code-block-collapsed-lines]': 'collapsedLines()',
    '[attr.data-collapsible]': 'shouldShowExpandToggle() ? "true" : "false"',
  },
})
export class SolarisCodeBlockComponent implements OnDestroy {
  private readonly translateService = inject(SolarisTranslateService, {
    optional: true,
  });
  private readonly customHighlighter = inject(SOLARIS_CODE_HIGHLIGHTER, {
    optional: true,
  });
  private readonly iconRegistry = inject(SolarisIconRegistryService);
  private readonly localIconSets = inject(SOLARIS_ICON_DEFINITIONS, {
    optional: true,
  });
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly themeService = inject(SolarisThemeService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  private readonly highlightState = signal<SolarisCodeHighlightResult>(
    createFallbackHighlight('', 'text'),
  );
  private readonly selectedCommandState = signal<string | null>(null);
  private readonly liveAnnouncementState = signal('');
  private readonly expandedState = signal(false);
  private readonly editingState = signal(false);
  private readonly draftState = signal('');
  protected readonly copiedState = signal(false);

  private readonly editorRef =
    viewChild<ElementRef<HTMLTextAreaElement>>('editor');
  private readonly editToggleRef =
    viewChild<ElementRef<HTMLButtonElement>>('editToggle');
  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');

  private copyResetTimer: ReturnType<typeof setTimeout> | null = null;
  private viewportAnimationTimer: ReturnType<typeof setTimeout> | null = null;
  private viewportAnimationId = 0;
  private highlightVersion = 0;
  private readonly themeVersion = signal(0);
  private themeObserver: MutationObserver | null = null;
  private themeMedia: MediaQueryList | null = null;
  private onThemeMediaChange: ((event: MediaQueryListEvent) => void) | null =
    null;

  readonly variant = input<SolarisCodeBlockVariant, string | null | undefined>(
    'code',
    { transform: (value) => normalizeVariant(value) },
  );

  readonly layout = input<SolarisCodeBlockLayout, string | null | undefined>(
    'block',
    { transform: (value) => normalizeLayout(value) },
  );

  readonly size = input<SolarisCodeBlockSize, string | null | undefined>('md', {
    transform: (value) => normalizeSize(value),
  });

  readonly radius = input<
    SolarisCodeBlockRadius | null,
    string | null | undefined
  >('md', { transform: (value) => normalizeRadius(value) });

  readonly appearance = input<
    SolarisCodeBlockAppearance,
    string | null | undefined
  >('surface', { transform: (value) => normalizeAppearance(value) });

  readonly copiedDuration = input(DEFAULT_CODE_BLOCK_COPIED_DURATION, {
    transform: (value: number | null | undefined) =>
      normalizePositiveInt(value, DEFAULT_CODE_BLOCK_COPIED_DURATION),
  });
  readonly collapsedLines = input(DEFAULT_CODE_BLOCK_COLLAPSED_LINES, {
    transform: (value: number | null | undefined) =>
      normalizeMinOneInt(value, DEFAULT_CODE_BLOCK_COLLAPSED_LINES),
  });

  readonly expandable = input(false, { transform: booleanAttribute });
  readonly expanded = input(false, { transform: booleanAttribute });
  readonly copyable = input(true, { transform: booleanAttribute });
  readonly editable = input(false, { transform: booleanAttribute });
  readonly commands = input<readonly SolarisCodeBlockCommand[]>([]);
  readonly code = input<string | null | undefined>(undefined);
  readonly commandSelectorAriaLabelKey = input<string | null>(null);
  readonly language = input<SolarisCodeBlockLanguage | null>(null);
  readonly commandSelectorAriaLabel = input<string | null>(null);
  readonly density = input<SolarisCodeBlockDensity>();
  readonly collapseLabelKey = input<string | null>(null);
  readonly identityLabelKey = input<string | null>(null);
  readonly selectedCommand = input<string | null>(null);
  readonly expandLabelKey = input<string | null>(null);
  readonly copiedLabelKey = input<string | null>(null);
  readonly collapseLabel = input<string | null>(null);
  readonly identityLabel = input<string | null>(null);
  readonly copyLabelKey = input<string | null>(null);
  readonly ariaLabelKey = input<string | null>(null);
  readonly copiedLabel = input<string | null>(null);
  readonly expandLabel = input<string | null>(null);
  readonly editLabel = input<string | null>(null);
  readonly saveLabel = input<string | null>(null);
  readonly cancelLabel = input<string | null>(null);
  readonly editLabelKey = input<string | null>(null);
  readonly saveLabelKey = input<string | null>(null);
  readonly cancelLabelKey = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null);
  readonly copyLabel = input<string | null>(null);

  readonly copied = output<string>();
  readonly codeChange = output<string>();
  readonly editingChange = output<boolean>();
  readonly expandedChange = output<boolean>();
  readonly selectedCommandChange = output<string | null>();

  protected readonly viewportId = `solaris-code-block-${nextCodeBlockId++}`;

  protected readonly effectiveDensity = computed(() => {
    return this.density() ?? this.themeService.density;
  });

  protected readonly resolvedCommands = computed<
    readonly SolarisCodeBlockResolvedCommand[]
  >(() =>
    this.commands().map((command) => ({
      ...command,
      resolvedLabel: this.resolveText(
        command.label,
        command.labelKey,
        command.id,
      ),
    })),
  );

  protected readonly currentCommand =
    computed<SolarisCodeBlockResolvedCommand | null>(() => {
      const commands = this.resolvedCommands();
      const selectedId = this.selectedCommandState();
      return (
        commands.find((command) => command.id === selectedId) ??
        commands[0] ??
        null
      );
    });

  protected readonly visibleCode = computed(() => {
    return this.currentCommand()?.code ?? this.code() ?? '';
  });

  protected readonly visibleLanguage =
    computed<SolarisCodeBlockLanguage | null>(() =>
      normalizeCodeBlockLanguage(
        this.currentCommand()?.language ??
          this.language() ??
          (this.variant() === 'command' ? 'shell' : 'text'),
      ),
    );

  protected readonly lines = computed(() => this.highlightState().lines);

  protected readonly isEmpty = computed(() => this.visibleCode().length === 0);

  protected readonly showCommandSelector = computed(
    () => this.resolvedCommands().length > 1,
  );

  protected readonly visibleLineCount = computed(() =>
    countLines(this.visibleCode()),
  );

  protected readonly shouldShowExpandToggle = computed(
    () =>
      this.layout() === 'block' &&
      this.expandable() &&
      this.visibleLineCount() > this.collapsedLines(),
  );

  protected readonly isEditing = computed(() => this.editingState());

  protected readonly draft = computed(() => this.draftState());

  protected readonly resolvedExpanded = computed(
    () =>
      this.editingState() ||
      !this.shouldShowExpandToggle() ||
      this.expandedState(),
  );

  protected readonly showCollapsedFade = computed(
    () => this.shouldShowExpandToggle() && !this.resolvedExpanded(),
  );

  protected readonly resolvedAriaLabel = computed(() =>
    this.resolveText(
      this.ariaLabel(),
      this.ariaLabelKey() ?? 'solaris.codeBlock.ariaLabel',
      'Code block',
    ),
  );

  protected readonly resolvedCommandSelectorAriaLabel = computed(() =>
    this.resolveText(
      this.commandSelectorAriaLabel(),
      this.commandSelectorAriaLabelKey() ??
        'solaris.codeBlock.commandSelector.ariaLabel',
      'Command selector',
    ),
  );

  protected readonly resolvedCopyLabel = computed(() =>
    this.resolveText(
      this.copyLabel(),
      this.copyLabelKey() ?? 'solaris.codeBlock.copy',
      'Copy code',
    ),
  );

  protected readonly resolvedCopiedLabel = computed(() =>
    this.resolveText(
      this.copiedLabel(),
      this.copiedLabelKey() ?? 'solaris.codeBlock.copied',
      'Code copied',
    ),
  );

  protected readonly resolvedExpandLabel = computed(() =>
    this.resolveText(
      this.expandLabel(),
      this.expandLabelKey() ?? 'solaris.codeBlock.expand',
      'Expand code',
    ),
  );

  protected readonly resolvedCollapseLabel = computed(() =>
    this.resolveText(
      this.collapseLabel(),
      this.collapseLabelKey() ?? 'solaris.codeBlock.collapse',
      'Collapse code',
    ),
  );

  protected readonly resolvedEditLabel = computed(() =>
    this.resolveText(
      this.editLabel(),
      this.editLabelKey() ?? 'solaris.codeBlock.edit',
      'Edit code',
    ),
  );

  protected readonly resolvedSaveLabel = computed(() =>
    this.resolveText(
      this.saveLabel(),
      this.saveLabelKey() ?? 'solaris.codeBlock.save',
      'Save changes',
    ),
  );

  protected readonly resolvedCancelLabel = computed(() =>
    this.resolveText(
      this.cancelLabel(),
      this.cancelLabelKey() ?? 'solaris.codeBlock.cancel',
      'Cancel editing',
    ),
  );

  protected readonly editToggleButtonLabel = computed(() =>
    this.editingState() ? this.resolvedSaveLabel() : this.resolvedEditLabel(),
  );

  protected readonly showEditToggle = computed(
    () => this.layout() === 'block' && this.editable(),
  );

  protected readonly copyButtonLabel = computed(() =>
    this.copiedState() ? this.resolvedCopiedLabel() : this.resolvedCopyLabel(),
  );

  protected readonly liveAnnouncement = computed(() =>
    this.liveAnnouncementState(),
  );

  protected readonly identityLabelText = computed(() => {
    const override = this.resolveText(
      this.identityLabel(),
      this.identityLabelKey(),
      undefined,
    );
    if (override) {
      return override;
    }
    const command = this.currentCommand();
    if (command) {
      return command.resolvedLabel;
    }
    return getLanguageDisplayLabel(this.visibleLanguage());
  });

  protected readonly identityBadgeText = computed(() => {
    const command = this.currentCommand();
    return getLanguageBadgeText(
      this.identityLabel() ??
        command?.icon ??
        command?.language ??
        this.visibleLanguage(),
    );
  });

  protected readonly identityIconName = computed(() => {
    if (this.identityLabel()) {
      return null;
    }
    const command = this.currentCommand();
    const key = normalizeCodeBlockLanguage(
      command?.icon ?? command?.language ?? this.visibleLanguage(),
    );
    if (this.hasLocalIcon(key)) return key;
    return this.iconRegistry.hasIcon(key) ? key : null;
  });

  private hasLocalIcon(name: string): boolean {
    for (const set of this.localIconSets ?? []) {
      if (set.some((concept) => concept.name === name)) return true;
    }
    return false;
  }

  constructor() {
    this.setupSelectedCommandSync();
    this.setupExpandedSync();
    this.setupHighlighting();
    this.setupThemeReactivity();
  }

  private setupSelectedCommandSync(): void {
    effect(() => {
      const commands = this.resolvedCommands();
      const selected = this.selectedCommand();
      const current = untracked(() => this.selectedCommandState());
      this.selectedCommandState.set(
        resolveSelectedCommandId(commands, selected, current),
      );
    });
  }

  private setupExpandedSync(): void {
    effect(() => {
      this.expandedState.set(this.expanded());
    });
  }

  private setupHighlighting(): void {
    effect((onCleanup) => {
      const code = this.visibleCode();
      const language = this.visibleLanguage();
      const highlighter = this.customHighlighter ?? DEFAULT_CODE_HIGHLIGHTER;
      this.themeVersion();
      const fallback = createFallbackHighlight(code, language);
      const version = ++this.highlightVersion;
      const result = runHighlight(
        highlighter,
        code,
        language,
        createHighlightContext(this.resolveColorScheme()),
        fallback,
      );
      if (!isPromiseLike(result)) {
        this.highlightState.set(result);
        return;
      }
      this.highlightState.set(fallback);
      let cancelled = false;
      onCleanup(() => {
        cancelled = true;
      });
      void result.then((resolved) => {
        if (cancelled || version !== this.highlightVersion) {
          return;
        }
        this.highlightState.set(resolved);
        this.changeDetectorRef.markForCheck();
      });
    });
  }

  private setupThemeReactivity(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const bump = (): void => this.themeVersion.update((value) => value + 1);
    if (typeof MutationObserver === 'function') {
      this.themeObserver = new MutationObserver((mutations) => {
        if (
          mutations.some((mutation) => mutation.attributeName === 'data-theme')
        ) {
          bump();
        }
      });
      this.themeObserver.observe(this.document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }
    const media = this.document.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    );
    if (media) {
      this.themeMedia = media;
      const handler = (): void => bump();
      this.onThemeMediaChange = handler;
      media.addEventListener('change', handler);
    }
  }

  ngOnDestroy(): void {
    this.clearCopyTimer();
    this.cancelViewportAnimation();
    this.themeObserver?.disconnect();
    this.themeObserver = null;
    if (this.themeMedia && this.onThemeMediaChange) {
      this.themeMedia.removeEventListener('change', this.onThemeMediaChange);
    }
    this.themeMedia = null;
    this.onThemeMediaChange = null;
  }

  protected handleCommandChange(value: unknown): void {
    if (typeof value !== 'string' || value.length === 0) {
      return;
    }
    if (this.editingState()) {
      this.cancelEditing();
    }
    const previous = this.selectedCommandState();
    this.selectedCommandState.set(value);
    this.selectedCommandChange.emit(value);
    if (previous === value) {
      return;
    }
    this.changeDetectorRef.detectChanges();
    this.replayContentSwap();
  }

  private replayContentSwap(): void {
    if (
      !isPlatformBrowser(this.platformId) ||
      this.reducedMotionEnabled() ||
      this.isEditing()
    ) {
      return;
    }
    const viewport = this.viewportRef()?.nativeElement ?? null;
    const pre = viewport?.querySelector('.solaris-code-block__pre') ?? null;
    if (!(pre instanceof HTMLElement)) {
      return;
    }
    pre.classList.remove(CONTENT_SWAP_CLASS);
    pre.getBoundingClientRect();
    pre.classList.add(CONTENT_SWAP_CLASS);
  }

  protected async handleCopy(): Promise<void> {
    const code = this.visibleCode();
    const ok = await this.copyToClipboard(code);
    if (!ok) {
      this.copiedState.set(false);
      this.liveAnnouncementState.set('');
      return;
    }
    this.copiedState.set(true);
    this.liveAnnouncementState.set(this.resolvedCopiedLabel());
    this.copied.emit(code);
    this.queueCopyReset();
    this.changeDetectorRef.detectChanges();
  }

  protected handleExpandToggle(): void {
    if (!this.shouldShowExpandToggle() || this.isEditing()) {
      return;
    }
    const next = !this.expandedState();
    const viewport = this.viewportRef()?.nativeElement ?? null;
    const startHeight = viewport?.getBoundingClientRect().height ?? 0;
    if (viewport && !next) {
      viewport.style.maxHeight = `${viewport.scrollHeight}px`;
    }
    this.expandedState.set(next);
    this.expandedChange.emit(next);
    this.animateViewportHeight(viewport, next, startHeight);
  }

  private animateViewportHeight(
    viewport: HTMLElement | null,
    expanded: boolean,
    startHeight: number,
  ): void {
    this.viewportAnimationId++;
    this.clearViewportAnimationTimer();
    const animationId = this.viewportAnimationId;
    if (
      !viewport ||
      !isPlatformBrowser(this.platformId) ||
      this.reducedMotionEnabled()
    ) {
      if (viewport) {
        this.resetViewportAnimation(viewport);
      }
      return;
    }
    this.changeDetectorRef.detectChanges();
    let endHeight: number;
    if (expanded) {
      endHeight = viewport.scrollHeight;
      if (endHeight <= startHeight + 1) {
        this.resetViewportAnimation(viewport);
        return;
      }
    } else {
      endHeight = this.collapsedViewportHeight(viewport);
      if (!Number.isFinite(endHeight) || endHeight >= startHeight - 1) {
        this.resetViewportAnimation(viewport);
        return;
      }
    }
    viewport.style.maxHeight = `${startHeight}px`;
    viewport.getBoundingClientRect();
    viewport.classList.add(VIEWPORT_ANIMATING_CLASS);
    const finish = (): void => {
      if (this.viewportAnimationId !== animationId) {
        return;
      }
      this.resetViewportAnimation(viewport);
    };
    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.propertyName !== 'max-height') {
        return;
      }
      viewport.removeEventListener('transitionend', onTransitionEnd);
      this.clearViewportAnimationTimer();
      finish();
    };
    viewport.addEventListener('transitionend', onTransitionEnd);
    this.viewportAnimationTimer = setTimeout(() => {
      viewport.removeEventListener('transitionend', onTransitionEnd);
      this.viewportAnimationTimer = null;
      finish();
    }, 400);
    this.requestNextFrame(() => {
      if (this.viewportAnimationId !== animationId) {
        return;
      }
      viewport.style.maxHeight = `${endHeight}px`;
    });
  }

  private collapsedViewportHeight(viewport: HTMLElement): number {
    const style = getComputedStyle(viewport);
    const lineHeight = Number.parseFloat(style.lineHeight);
    const paddingTop = Number.parseFloat(style.paddingTop);
    const paddingBottom = Number.parseFloat(style.paddingBottom);
    if (
      !Number.isFinite(lineHeight) ||
      !Number.isFinite(paddingTop) ||
      !Number.isFinite(paddingBottom)
    ) {
      return Number.NaN;
    }
    return this.collapsedLines() * lineHeight + paddingTop + paddingBottom;
  }

  private resetViewportAnimation(viewport: HTMLElement): void {
    viewport.style.maxHeight = '';
    viewport.classList.remove(VIEWPORT_ANIMATING_CLASS);
  }

  private requestNextFrame(callback: () => void): void {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => callback());
      return;
    }
    setTimeout(() => callback(), 0);
  }

  private reducedMotionEnabled(): boolean {
    if (
      this.document.documentElement.getAttribute('data-reduced-motion') ===
      'true'
    ) {
      return true;
    }
    const view = this.document.defaultView;
    return (
      typeof view?.matchMedia === 'function' &&
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private clearViewportAnimationTimer(): void {
    if (this.viewportAnimationTimer == null) {
      return;
    }
    clearTimeout(this.viewportAnimationTimer);
    this.viewportAnimationTimer = null;
  }

  private cancelViewportAnimation(): void {
    this.viewportAnimationId++;
    this.clearViewportAnimationTimer();
    const viewport = this.viewportRef()?.nativeElement;
    if (viewport) {
      this.resetViewportAnimation(viewport);
    }
  }

  protected handleEditToggle(): void {
    if (!this.editable() || this.layout() !== 'block') {
      return;
    }
    if (this.editingState()) {
      this.saveEditing();
      return;
    }
    this.draftState.set(this.visibleCode());
    this.editingState.set(true);
    this.editingChange.emit(true);
    this.focusEditor();
  }

  protected handleEditCancel(): void {
    if (!this.editingState()) {
      return;
    }
    this.cancelEditing();
    this.focusEditToggle();
  }

  protected handleDraftInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    if (!target) {
      return;
    }
    this.draftState.set(target.value);
  }

  protected handleEditorKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelEditing();
      this.focusEditToggle();
      return;
    }
    if (
      event.key === 'Enter' &&
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      this.saveEditing();
      this.focusEditToggle();
    }
  }

  protected handleActionKeydown(
    event: KeyboardEvent,
    action: 'copy' | 'expand' | 'edit' | 'cancel',
  ): void {
    if (!isActivationKey(event)) {
      return;
    }
    event.preventDefault();
    if (action === 'copy') {
      void this.handleCopy();
      return;
    }
    if (action === 'edit') {
      this.handleEditToggle();
      return;
    }
    if (action === 'cancel') {
      this.handleEditCancel();
      return;
    }
    this.handleExpandToggle();
  }

  private saveEditing(): void {
    const draft = this.draftState();
    this.editingState.set(false);
    this.editingChange.emit(false);
    this.liveAnnouncementState.set(this.resolvedSaveLabel());
    this.codeChange.emit(draft);
  }

  private cancelEditing(): void {
    this.draftState.set('');
    this.editingState.set(false);
    this.editingChange.emit(false);
  }

  private focusEditor(): void {
    queueMicrotask(() => {
      this.editorRef()?.nativeElement.focus();
    });
  }

  private focusEditToggle(): void {
    queueMicrotask(() => {
      this.editToggleRef()?.nativeElement.focus();
    });
  }

  private resolveColorScheme(): SolarisCodeHighlightContext['colorScheme'] {
    const configured = this.themeService.colorScheme;
    if (configured === 'dark') {
      return 'dark';
    }
    if (configured === 'light') {
      return 'light';
    }
    if (isPlatformBrowser(this.platformId)) {
      const flagged = this.document.documentElement.getAttribute('data-theme');
      if (flagged === 'dark' || flagged === 'high-contrast-dark') {
        return 'dark';
      }
      if (flagged === 'light' || flagged === 'high-contrast') {
        return 'light';
      }
      if (
        this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
          ?.matches === true
      ) {
        return 'dark';
      }
    }
    return 'light';
  }

  private resolveText(
    direct: string | null | undefined,
    key: string | null | undefined,
    fallback: string | undefined,
  ): string {
    if (direct) {
      return direct;
    }
    if (key && this.translateService) {
      const translated = this.translateService.translate(key);
      if (translated !== key) {
        return translated;
      }
      if (fallback !== undefined) {
        return fallback;
      }
      return key;
    }
    return fallback ?? key ?? '';
  }

  private async copyToClipboard(value: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    try {
      const clipboard = this.document.defaultView?.navigator.clipboard;
      if (!clipboard?.writeText) {
        return false;
      }
      await clipboard.writeText(value);
      return true;
    } catch {
      return false;
    }
  }

  private queueCopyReset(): void {
    this.clearCopyTimer();
    this.copyResetTimer = setTimeout(() => {
      this.copiedState.set(false);
      this.liveAnnouncementState.set('');
      this.copyResetTimer = null;
      this.changeDetectorRef.detectChanges();
    }, this.copiedDuration());
  }

  private clearCopyTimer(): void {
    if (this.copyResetTimer == null) {
      return;
    }
    clearTimeout(this.copyResetTimer);
    this.copyResetTimer = null;
  }
}
