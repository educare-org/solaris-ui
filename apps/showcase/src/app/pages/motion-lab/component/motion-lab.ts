import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import {
  SolarisBadgeComponent,
  SolarisBreadcrumbComponent,
  SolarisButtonDirective,
  SolarisCodeBlockComponent,
  SolarisCollapsibleComponent,
  SolarisFormFieldComponent,
  SolarisInputDirective,
  SolarisOptionComponent,
  SolarisPopoverDirective,
  SolarisPopoverTriggerDirective,
  SolarisSegmentedControlComponent,
  SolarisSegmentedItemComponent,
  SolarisSelectComponent,
  SolarisSliderComponent,
  SolarisSwitchComponent,
  SolarisTabComponent,
  SolarisTabPanelComponent,
  SolarisTabsComponent,
  SolarisTranslatePipe,
  SolarisTranslateService,
  type SolarisBreadcrumbItem,
  type SolarisBreadcrumbNavigateEvent,
  type SolarisTabsChangeEvent,
} from '@solaris-ui/angular';

import { ShowcaseDocsPageFooter } from '../../../shell/docs-page-footer/docs-page-footer';
import type { ShowcaseDocsPageNav } from '../../../shell/docs-page-header/docs-page-header';

import {
  cubicBezierCss,
  easingProgress,
  parseCssDuration,
  updateCurveCoordinate,
  type CubicBezierCurve,
} from '../functions/motion-lab-curves';
import {
  buildExperimentalReference,
  buildProductionReference,
  type LabExport,
} from '../functions/motion-lab-export';
import {
  MOTION_LAB_BREADCRUMBS,
  MOTION_LAB_BRAND_DURATION,
  MOTION_LAB_CODE,
  MOTION_LAB_CUSTOM_DURATION,
  MOTION_LAB_EASINGS,
  MOTION_LAB_NAVIGATION,
  MOTION_LAB_ORBITAL_SIZES,
  MOTION_LAB_OVERRIDE_TARGETS,
  MOTION_LAB_PREV,
  MOTION_LAB_PROFILES,
  MOTION_LAB_PROFILE_SPECS,
  MOTION_LAB_SPEEDS,
  MOTION_LAB_STAGGER_STEPS,
  type MotionLabButtonState,
  type MotionLabEasingName,
  type MotionLabInspectorEntry,
  type MotionLabInteraction,
  type MotionLabMode,
  type MotionLabOverride,
  type MotionLabOverrideTarget,
  type MotionLabPresence,
  type MotionLabProfile,
  type MotionLabSpatial,
} from '../model/motion-lab.data';

@Component({
  standalone: true,
  imports: [
    SolarisBadgeComponent,
    SolarisBreadcrumbComponent,
    SolarisButtonDirective,
    SolarisCodeBlockComponent,
    SolarisCollapsibleComponent,
    SolarisFormFieldComponent,
    SolarisInputDirective,
    SolarisOptionComponent,
    SolarisPopoverDirective,
    SolarisPopoverTriggerDirective,
    SolarisSegmentedControlComponent,
    SolarisSegmentedItemComponent,
    SolarisSelectComponent,
    SolarisSliderComponent,
    SolarisSwitchComponent,
    SolarisTabComponent,
    SolarisTabPanelComponent,
    SolarisTabsComponent,
    SolarisTranslatePipe,
    ShowcaseDocsPageFooter,
  ],
  templateUrl: './motion-lab.html',
  styleUrls: ['./motion-lab.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MotionLabPage {
  private readonly translateService = inject(SolarisTranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly labRoot =
    viewChild.required<ElementRef<HTMLElement>>('labRoot');

  protected readonly navigation = MOTION_LAB_NAVIGATION;
  protected readonly profiles = MOTION_LAB_PROFILES;
  protected readonly easings = MOTION_LAB_EASINGS;
  protected readonly speeds = MOTION_LAB_SPEEDS;
  protected readonly staggerSteps = MOTION_LAB_STAGGER_STEPS;
  protected readonly orbitalSizes = MOTION_LAB_ORBITAL_SIZES;
  protected readonly profileItems = [0, 1, 2];
  protected readonly staggerItems = [0, 1, 2, 3, 4, 5];
  protected readonly breadcrumbs: SolarisBreadcrumbItem[] = [
    ...MOTION_LAB_BREADCRUMBS,
  ];
  protected readonly prev: ShowcaseDocsPageNav = MOTION_LAB_PREV;
  protected readonly interactionOptions: readonly MotionLabInteraction[] = [
    'button',
    'switch',
    'segmented',
  ];
  protected readonly buttonStates: readonly MotionLabButtonState[] = [
    'enabled',
    'disabled',
    'loading',
  ];
  protected readonly presenceOptions: readonly MotionLabPresence[] = [
    'popover',
    'expand',
  ];
  protected readonly spatialOptions: readonly MotionLabSpatial[] = [
    'resize',
    'stagger',
  ];

  protected readonly mode = signal<MotionLabMode>('easing');
  protected readonly activeStudy = computed(
    () =>
      this.navigation.find((item) => item.id === this.mode()) ??
      this.navigation[1],
  );
  protected readonly activeCode = computed(() => MOTION_LAB_CODE[this.mode()]);
  protected readonly reduced = signal(false);
  protected readonly osReduced = signal(false);
  protected readonly docReduced = signal(false);
  protected readonly speed = signal(1);
  protected readonly statusKey = signal('motion-lab.status.ready');
  protected readonly motionReduced = computed(
    () => this.reduced() || this.osReduced() || this.docReduced(),
  );
  protected readonly reducedAttr = computed(() =>
    this.motionReduced() ? 'true' : null,
  );

  protected readonly interaction = signal<MotionLabInteraction>('button');
  protected readonly buttonState = signal<MotionLabButtonState>('enabled');
  protected readonly switchChecked = signal(false);
  protected readonly selectedPeriod = signal('day');

  protected readonly presence = signal<MotionLabPresence>('popover');
  protected readonly presenceExpanded = signal(false);
  protected readonly presenceOpen = signal(false);

  protected readonly spatial = signal<MotionLabSpatial>('resize');
  protected readonly spatialExpanded = signal(false);
  protected readonly staggerStep = signal(40);

  protected readonly selectedEasing = signal<MotionLabEasingName>('fluid');
  protected readonly customCurve = signal<CubicBezierCurve>([0.16, 1, 0.3, 1]);
  protected readonly duration = signal(MOTION_LAB_CUSTOM_DURATION);
  protected readonly activeCurve = computed<CubicBezierCurve>(() => {
    if (this.selectedEasing() === 'custom') {
      return this.customCurve();
    }
    return (
      this.easings.find((item) => item.name === this.selectedEasing())?.curve ??
      this.easings[2].curve
    );
  });
  protected readonly activeCurveCss = computed(() =>
    cubicBezierCss(this.activeCurve()),
  );
  protected readonly easingCss = computed(
    () =>
      `transition: transform ${this.duration()}ms ${this.activeCurveCss()};`,
  );
  protected readonly effectiveDuration = computed(() =>
    this.motionReduced() ? 0 : Math.round(this.duration() / this.speed()),
  );

  protected readonly orbitalSize = signal(96);
  protected readonly inspectorEntries = signal<
    readonly MotionLabInspectorEntry[]
  >([]);
  protected readonly profileSpecs = MOTION_LAB_PROFILE_SPECS;
  protected readonly journeyPct = signal(100);
  protected readonly journeyPx = signal(0);
  protected readonly timelineElapsed = signal(0);
  protected readonly timelinePlaying = signal(false);
  protected readonly overrides = signal<
    Partial<Record<MotionLabOverrideTarget, MotionLabOverride>>
  >({});
  protected readonly overrideTarget = signal<MotionLabOverrideTarget>(
    'interactions-button',
  );
  protected readonly overrideTargets = MOTION_LAB_OVERRIDE_TARGETS;
  protected readonly exportPreview = signal<LabExport | null>(null);
  protected readonly exportStatus = signal<string | null>(null);
  protected readonly referenceCode = computed(
    () => this.exportPreview()?.code ?? this.activeCode(),
  );
  protected readonly referenceLang = computed<'css' | 'html'>(() => {
    const preview = this.exportPreview()?.language;
    if (preview) {
      return preview;
    }
    const mode = this.mode();
    return mode === 'easing' || mode === 'spatial' || mode === 'brand'
      ? 'css'
      : 'html';
  });
  protected readonly canTimeline = computed(() => {
    const mode = this.mode();
    return (
      mode === 'easing' ||
      mode === 'brand' ||
      (mode === 'spatial' && this.spatial() === 'stagger')
    );
  });
  protected readonly timelineTotal = computed(() => {
    if (this.mode() === 'brand') {
      return MOTION_LAB_BRAND_DURATION;
    }
    if (this.mode() === 'easing') {
      return Math.max(0, this.duration());
    }
    if (this.mode() === 'spatial' && this.spatial() === 'stagger') {
      const step = this.staggerStep();
      return Math.max(
        0,
        this.resolveStagger().duration +
          Math.min(5, this.staggerItems.length - 1) * step,
      );
    }
    return 0;
  });
  protected readonly elapsedLabel = computed(
    () =>
      `${Math.round(this.timelineElapsed())} / ${Math.round(this.timelineTotal())} ms`,
  );
  protected readonly curveProgressText = computed(() => {
    const total = Math.max(1, this.duration());
    const fraction = Math.min(1, Math.max(0, this.timelineElapsed() / total));
    return `${(easingProgress(this.activeCurve(), fraction) * 100).toFixed(1)}%`;
  });
  protected readonly applyStatusKey = computed(() => {
    const target = this.overrideTarget();
    if (this.overrides()[target]) {
      return 'motion-lab.override.staged';
    }
    if (target === 'presence' || target.startsWith('interactions-')) {
      return 'motion-lab.override.componentOwned';
    }
    return 'motion-lab.override.hint';
  });
  protected readonly playLabelKey = computed(() => {
    const current = this.mode();
    if (current === 'spatial' && this.spatial() === 'resize') {
      return 'motion-lab.action.toggleLayout';
    }
    if (current === 'presence') {
      return 'motion-lab.action.toggleOverlay';
    }
    if (current === 'brand') {
      return 'motion-lab.action.rotate';
    }
    return 'motion-lab.action.play';
  });

  private easingForward = false;
  private animationGeneration = 0;
  private osMedia: MediaQueryList | null = null;
  private onOsMediaChange: ((event: MediaQueryListEvent) => void) | null = null;
  private docObserver: MutationObserver | null = null;
  private onDocumentKeydown: ((event: KeyboardEvent) => void) | null = null;
  private onWindowResize: (() => void) | null = null;
  private readonly rafIds = new Set<number>();
  private orbitalTarget = 0;
  private orbitalFlight: {
    animation: Animation;
    from: number;
    to: number;
  } | null = null;
  private timelineSet: Animation[] = [];
  private timelinePrepared = false;
  private timelineFrame: number | null = null;
  private journeyRetryQueued = false;

  constructor() {
    afterNextRender(() => {
      this.refreshInspector();
      this.refreshJourneyGeometry();
      const media = this.mediaQuery();
      if (media) {
        this.osMedia = media;
        this.osReduced.set(media.matches);
        const handler = (): void => {
          this.osReduced.set(media.matches);
          this.syncReducedMotion();
        };
        this.onOsMediaChange = handler;
        media.addEventListener('change', handler);
      }
      const root = this.document.documentElement;
      const syncDocReduce = (): void => {
        this.docReduced.set(
          root.getAttribute('data-reduced-motion') === 'true',
        );
      };
      syncDocReduce();
      if (typeof MutationObserver === 'function') {
        this.docObserver = new MutationObserver(() => {
          syncDocReduce();
          this.syncReducedMotion();
        });
        this.docObserver.observe(root, {
          attributes: true,
          attributeFilter: ['data-reduced-motion'],
        });
      }
      const view = this.document.defaultView;
      if (view && typeof view.addEventListener === 'function') {
        const syncJourney = (): void => {
          if (this.mode() === 'easing') {
            this.refreshJourneyGeometry();
          }
        };
        view.addEventListener('resize', syncJourney);
        this.onWindowResize = syncJourney;
      }
      if (typeof this.document.addEventListener === 'function') {
        const onKeydown = (event: KeyboardEvent): void => {
          if (event.key !== 'Escape' || this.mode() !== 'presence') {
            return;
          }
          if (this.presence() === 'expand' && this.presenceExpanded()) {
            this.presenceExpanded.set(false);
            this.statusKey.set('motion-lab.status.closed');
            this.queueInspectorRefresh();
            return;
          }
          if (this.presenceOpen()) {
            this.presenceOpen.set(false);
            this.statusKey.set('motion-lab.status.closed');
            this.queueInspectorRefresh();
          }
        };
        this.onDocumentKeydown = onKeydown;
        this.document.addEventListener('keydown', onKeydown);
      }
    });
    this.destroyRef.onDestroy(() => {
      this.stopClock();
      this.cancelStageAnimations();
      if (this.osMedia && this.onOsMediaChange) {
        this.osMedia.removeEventListener('change', this.onOsMediaChange);
      }
      if (this.onDocumentKeydown) {
        this.document.removeEventListener('keydown', this.onDocumentKeydown);
        this.onDocumentKeydown = null;
      }
      if (this.onWindowResize) {
        this.document.defaultView?.removeEventListener?.(
          'resize',
          this.onWindowResize,
        );
        this.onWindowResize = null;
      }
      this.docObserver?.disconnect();
      this.docObserver = null;
      for (const id of this.rafIds) {
        this.document.defaultView?.cancelAnimationFrame?.(id);
      }
      this.rafIds.clear();
    });
  }

  protected setMode(value: MotionLabMode): void {
    if (value === this.mode()) {
      return;
    }
    this.stopClock();
    this.cancelStageAnimations();
    this.orbitalTarget = 0;
    this.orbitalFlight = null;
    this.timelineSet = [];
    this.timelinePrepared = false;
    this.timelineElapsed.set(0);
    this.exportPreview.set(null);
    this.mode.set(value);
    this.spatialExpanded.set(false);
    this.presenceExpanded.set(false);
    this.statusKey.set('motion-lab.status.ready');
    this.queueInspectorRefresh();
    this.queueFrame(() => this.refreshJourneyGeometry());
  }

  protected onStudyTabChange(event: SolarisTabsChangeEvent): void {
    const next = this.navigation.find((item) => item.id === event.value);
    if (next) {
      this.setMode(next.id);
    }
  }

  protected onCrumbNavigate(event: SolarisBreadcrumbNavigateEvent): void {
    event.event?.preventDefault();
    if (event.item.href) {
      void this.router.navigateByUrl(event.item.href);
    }
  }

  protected setSpeed(value: number): void {
    if (!this.speeds.includes(value)) {
      return;
    }
    this.speed.set(value);
    this.queueInspectorRefresh();
  }

  protected setInteraction(value: MotionLabInteraction): void {
    this.interaction.set(value);
    this.queueInspectorRefresh();
  }

  protected setButtonState(value: MotionLabButtonState): void {
    this.buttonState.set(value);
    this.queueInspectorRefresh();
  }

  protected setPresence(value: MotionLabPresence): void {
    this.presence.set(value);
    this.queueInspectorRefresh();
  }

  protected setSpatial(value: MotionLabSpatial): void {
    this.cancelStageAnimations();
    this.spatial.set(value);
    this.queueInspectorRefresh();
  }

  protected setStaggerStep(value: number): void {
    if (this.staggerSteps.includes(value)) {
      this.staggerStep.set(value);
      this.queueInspectorRefresh();
    }
  }

  protected setOrbitalSize(value: number): void {
    if (this.orbitalSizes.includes(value)) {
      this.orbitalSize.set(value);
    }
  }

  protected selectEasing(value: MotionLabEasingName): void {
    if (
      value !== 'custom' &&
      !this.easings.some((easing) => easing.name === value)
    ) {
      return;
    }
    if (value !== 'custom') {
      const preset = this.easings.find((easing) => easing.name === value);
      if (preset) {
        this.customCurve.set(preset.curve);
      }
    }
    this.selectedEasing.set(value);
    this.resetTimeline();
    this.queueInspectorRefresh();
  }

  protected setDuration(event: Event): void {
    const value = Number.parseFloat(
      (event.target as HTMLInputElement | null)?.value ?? '',
    );
    if (Number.isFinite(value)) {
      this.duration.set(Math.min(800, Math.max(100, value)));
      this.queueInspectorRefresh();
    }
  }

  protected setCurveCoordinate(index: number, event: Event): void {
    const target = event.target as HTMLInputElement | null;
    const value = Number.parseFloat(target?.value ?? '');
    if (!Number.isFinite(value)) {
      if (target) {
        target.value = String(this.activeCurve()[index]);
      }
      return;
    }
    this.applyCurveCoordinate(index, value);
  }

  protected moveCurveHandle(index: number, event: PointerEvent): void {
    const handle = event.currentTarget as Element | null;
    const svg = handle?.closest('svg');
    if (!handle || !svg || event.buttons === 0) {
      return;
    }
    event.preventDefault();
    if (!handle.hasPointerCapture(event.pointerId)) {
      handle.setPointerCapture(event.pointerId);
    }
    const rect = svg.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * 252;
    const viewY = ((event.clientY - rect.top) / rect.height) * 159;
    const curveIndex = index === 0 ? 0 : 2;
    const nextX = (viewX - 31) / 202;
    const nextY = (111 - viewY) / 66;
    const withX = updateCurveCoordinate(
      this.selectedEasing() === 'custom'
        ? this.customCurve()
        : this.activeCurve(),
      curveIndex,
      nextX,
    );
    this.customCurve.set(updateCurveCoordinate(withX, curveIndex + 1, nextY));
    this.selectedEasing.set('custom');
    this.resetTimeline();
    this.queueInspectorRefresh();
  }

  protected captureCurveHandle(event: PointerEvent): void {
    (event.currentTarget as Element | null)?.setPointerCapture(event.pointerId);
  }

  protected moveCurveHandleWithKeyboard(
    index: number,
    event: KeyboardEvent,
  ): void {
    const deltas: Readonly<Record<string, readonly [number, number]>> = {
      ArrowLeft: [-0.01, 0],
      ArrowRight: [0.01, 0],
      ArrowUp: [0, 0.01],
      ArrowDown: [0, -0.01],
    };
    const delta = deltas[event.key];
    if (!delta) {
      return;
    }
    event.preventDefault();
    const curve = this.activeCurve();
    const curveIndex = index === 0 ? 0 : 2;
    const withX = updateCurveCoordinate(
      curve,
      curveIndex,
      curve[curveIndex] + delta[0],
    );
    this.customCurve.set(
      updateCurveCoordinate(
        withX,
        curveIndex + 1,
        withX[curveIndex + 1] + delta[1],
      ),
    );
    this.selectedEasing.set('custom');
    this.resetTimeline();
    this.queueInspectorRefresh();
  }

  protected curvePath(): string {
    const [x1, y1, x2, y2] = this.activeCurve();
    return `M31 111 C${31 + 202 * x1} ${111 - 66 * y1} ${
      31 + 202 * x2
    } ${111 - 66 * y2} 233 45`;
  }

  protected curveHandleX(index: number): number {
    return 31 + 202 * this.activeCurve()[index === 0 ? 0 : 2];
  }

  protected curveHandleY(index: number): number {
    return 111 - 66 * this.activeCurve()[index === 0 ? 1 : 3];
  }

  protected curveCoordinate(index: number): number {
    return this.activeCurve()[index];
  }

  protected curveHandleValue(handle: number): number {
    return this.activeCurve()[handle === 0 ? 0 : 2];
  }

  protected curveHandleText(handle: number): string {
    const point = handle + 1;
    const x = this.activeCurve()[handle === 0 ? 0 : 2];
    const y = this.activeCurve()[handle === 0 ? 1 : 3];
    return `X${point} ${x}, Y${point} ${y}`;
  }

  protected play(): void {
    if (this.canTimeline() && this.mode() !== 'brand') {
      const resumable =
        this.mode() === 'easing' &&
        !this.timelinePlaying() &&
        this.timelinePrepared &&
        this.timelineElapsed() > 0 &&
        this.timelineElapsed() < this.timelineTotal();
      if (!resumable) {
        this.easingForward = !this.easingForward;
      }
      this.playTimeline();
      return;
    }
    switch (this.mode()) {
      case 'profiles':
        this.playProfiles();
        break;
      case 'presence':
        this.playPresence();
        break;
      case 'spatial':
        this.playSpatial();
        break;
      case 'brand':
        this.playBrand();
        break;
      default:
        break;
    }
  }

  protected pauseTimeline(): void {
    if (!this.timelinePlaying()) {
      return;
    }
    for (const animation of this.timelineSet) {
      try {
        animation.pause();
      } catch {
        continue;
      }
    }
    this.stopClock();
    this.statusKey.set('motion-lab.status.paused');
    this.queueInspectorRefresh();
  }

  protected resetStudy(): void {
    this.resetTimeline();
    this.cancelStageAnimations();
    this.orbitalTarget = 0;
    this.orbitalFlight = null;
    const arcs = this.labRoot().nativeElement.querySelector<HTMLElement>(
      '.motion-lab__orbital-arcs',
    );
    if (arcs) {
      arcs.style.transform = '';
    }
    this.statusKey.set('motion-lab.status.ready');
    if (this.mode() === 'easing') {
      this.easingForward = false;
      this.paintEasingEnds(0);
    }
    if (this.mode() === 'spatial') {
      this.spatialExpanded.set(false);
    }
    if (this.mode() === 'presence') {
      this.presenceExpanded.set(false);
    }
    this.queueInspectorRefresh();
  }

  protected handleReducedMotion(value: boolean): void {
    this.reduced.set(value);
    this.syncReducedMotion();
  }

  private syncReducedMotion(): void {
    this.stopClock();
    this.cancelStageAnimations();
    this.timelineSet = [];
    this.timelinePrepared = false;
    if (this.motionReduced() && this.canTimeline()) {
      this.seekTimeline(this.timelineTotal(), { quiet: true });
    }
    this.statusKey.set(
      this.motionReduced()
        ? 'motion-lab.status.reduced'
        : 'motion-lab.status.ready',
    );
    this.queueInspectorRefresh();
  }

  protected handleInteractionChange(): void {
    this.queueInspectorRefresh();
  }

  protected handlePresenceExpanded(value: boolean): void {
    this.presenceExpanded.set(value);
    this.statusKey.set(
      value ? 'motion-lab.status.open' : 'motion-lab.status.closed',
    );
    this.queueInspectorRefresh();
  }

  protected queueInspectorRefresh(): void {
    this.queueFrame(() => this.refreshInspector());
  }

  private applyCurveCoordinate(index: number, value: number): void {
    const base =
      this.selectedEasing() === 'custom'
        ? this.customCurve()
        : this.activeCurve();
    this.customCurve.set(updateCurveCoordinate(base, index, value));
    this.selectedEasing.set('custom');
    this.resetTimeline();
    this.queueInspectorRefresh();
  }

  private playProfiles(): void {
    this.cancelStageAnimations();
    const root = this.labRoot().nativeElement;
    const animations: Animation[] = [];
    root
      .querySelectorAll<HTMLElement>('.motion-lab__profile-card')
      .forEach((card) => {
        const computed = this.computedStyle(card);
        if (!computed) {
          return;
        }
        const profile = card.dataset['profile'] as MotionLabProfile;
        const duration = this.motionReduced()
          ? 0
          : parseCssDuration(
              computed.getPropertyValue('--solaris-motion-duration-enter'),
            ) / this.speed();
        const distance =
          computed
            .getPropertyValue('--solaris-motion-spatial-distance')
            .trim() || '0px';
        const stagger =
          parseCssDuration(
            computed.getPropertyValue('--solaris-motion-stagger-step'),
          ) / this.speed();
        const easingToken =
          profile === 'expressive'
            ? '--solaris-motion-easing-elastic'
            : '--solaris-motion-easing-fluid';
        const easing =
          computed.getPropertyValue(easingToken).trim() || 'linear';
        card
          .querySelectorAll<HTMLElement>('.motion-lab__profile-item')
          .forEach((item, index) => {
            if (duration === 0 || typeof item.animate !== 'function') {
              return;
            }
            animations.push(
              item.animate(
                [
                  { opacity: 0, transform: `translateY(${distance})` },
                  { opacity: 1, transform: 'translateY(0)' },
                ],
                {
                  duration,
                  delay: Math.min(index, 6) * stagger,
                  easing,
                  fill: 'both',
                },
              ),
            );
          });
      });
    this.trackAnimations(animations);
  }

  private playPresence(): void {
    if (this.presence() === 'popover') {
      this.presenceOpen.update((value) => !value);
      this.labRoot()
        .nativeElement.querySelector<HTMLButtonElement>(
          '[data-testid="presence-popover-trigger"]',
        )
        ?.click();
      this.queueFrame(() =>
        this.queueFrame(() => {
          const root = this.labRoot().nativeElement;
          const trigger = root.querySelector(
            '[data-testid="presence-popover-trigger"]',
          );
          const panel = this.document.querySelector(
            '[data-testid="presence-popover-panel"]',
          );
          const open =
            trigger?.getAttribute('aria-expanded') === 'true' || panel !== null;
          this.statusKey.set(
            open ? 'motion-lab.status.open' : 'motion-lab.status.closed',
          );
          this.refreshInspector();
        }),
      );
      return;
    }
    this.handlePresenceExpanded(!this.presenceExpanded());
  }

  private playSpatial(): void {
    if (this.spatial() === 'resize') {
      this.spatialExpanded.update((value) => !value);
      this.statusKey.set(
        this.spatialExpanded()
          ? 'motion-lab.status.expanded'
          : 'motion-lab.status.collapsed',
      );
      this.queueInspectorRefresh();
      return;
    }
    this.cancelStageAnimations();
    const duration = this.effectiveDuration();
    const rootStyle = this.computedStyle(this.labRoot().nativeElement);
    const travel =
      Number.parseFloat(
        rootStyle
          ?.getPropertyValue('--solaris-motion-spatial-distance')
          .trim() ?? '',
      ) || 8;
    const animations =
      duration === 0
        ? []
        : Array.from(
            this.labRoot().nativeElement.querySelectorAll<HTMLElement>(
              '.motion-lab__stagger-item',
            ),
          ).flatMap((item, index) =>
            typeof item.animate === 'function'
              ? [
                  item.animate(
                    [
                      {
                        opacity: 0,
                        transform: `translateY(${travel}px)`,
                      },
                      { opacity: 1, transform: 'translateY(0)' },
                    ],
                    {
                      duration,
                      delay:
                        (Math.min(index, 6) * this.staggerStep()) /
                        this.speed(),
                      easing: this.activeCurveCss(),
                      fill: 'both',
                    },
                  ),
                ]
              : [],
          );
    this.trackAnimations(animations);
  }

  private playBrand(): void {
    const arcs = this.labRoot().nativeElement.querySelector<SVGGElement>(
      '.motion-lab__orbital-arcs',
    );
    if (!arcs) {
      return;
    }
    this.resetTimeline();
    if (this.motionReduced()) {
      this.statusKey.set('motion-lab.status.static');
      return;
    }
    let start = this.orbitalTarget;
    const flight = this.orbitalFlight;
    if (flight && flight.animation.playState === 'running') {
      const timing = flight.animation.effect?.getTiming?.();
      const total =
        typeof timing?.duration === 'number' && timing.duration > 0
          ? timing.duration
          : MOTION_LAB_BRAND_DURATION / this.speed();
      const elapsed = Number(flight.animation.currentTime ?? 0);
      const progress = Math.min(1, Math.max(0, elapsed / total));
      start = flight.from + (flight.to - flight.from) * progress;
      flight.animation.cancel();
    } else {
      this.stageAnimations(arcs).forEach((animation) => animation.cancel());
    }
    this.orbitalFlight = null;
    const target = start + 180;
    this.orbitalTarget = target;
    arcs.style.setProperty('transform', `rotate(${target}deg)`);
    if (typeof arcs.animate !== 'function') {
      this.statusKey.set('motion-lab.status.settled');
      this.queueInspectorRefresh();
      return;
    }
    const animation = arcs.animate(
      [
        { transform: `rotate(${start}deg)` },
        { transform: `rotate(${target}deg)` },
      ],
      {
        duration: MOTION_LAB_BRAND_DURATION / this.speed(),
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'both',
      },
    );
    this.orbitalFlight = { animation, from: start, to: target };
    this.trackAnimations([animation]);
    this.pollOrbitalFlight();
  }

  private pollOrbitalFlight(): void {
    const flight = this.orbitalFlight;
    const view = this.document.defaultView;
    if (!flight) {
      return;
    }
    if (!view || typeof view.requestAnimationFrame !== 'function') {
      this.timelineElapsed.set(MOTION_LAB_BRAND_DURATION);
      return;
    }
    const step = (): void => {
      if (this.orbitalFlight !== flight) {
        return;
      }
      const current = Number(flight.animation.currentTime ?? Number.NaN);
      if (Number.isFinite(current)) {
        this.timelineElapsed.set(
          Math.max(0, Math.min(MOTION_LAB_BRAND_DURATION, current)),
        );
      }
      if (
        flight.animation.playState === 'finished' ||
        flight.animation.playState === 'idle'
      ) {
        return;
      }
      view.requestAnimationFrame(step);
    };
    view.requestAnimationFrame(step);
  }

  protected setJourney(event: Event): void {
    const value = Number.parseFloat(
      (event.target as HTMLInputElement | null)?.value ?? '',
    );
    if (Number.isFinite(value)) {
      this.journeyPct.set(Math.min(100, Math.max(10, value)));
      this.resetTimeline();
      this.queueFrame(() => this.refreshJourneyGeometry());
      this.queueInspectorRefresh();
    }
  }

  protected setOverrideTarget(value: MotionLabOverrideTarget): void {
    this.overrideTarget.set(value);
    this.queueInspectorRefresh();
  }

  protected applyOverride(): void {
    const target = this.overrideTarget();
    this.overrides.update((current) => ({
      ...current,
      [target]: {
        duration: Math.max(0, Math.round(this.duration())),
        easing: this.activeCurveCss(),
      },
    }));
    if (target === 'spatial-stagger' || target === 'spatial-resize') {
      this.resetTimeline();
      this.queueFrame(() => this.refreshJourneyGeometry());
    }
    this.queueInspectorRefresh();
  }

  protected clearOverride(): void {
    const target = this.overrideTarget();
    this.overrides.update((current) => {
      const next = { ...current };
      delete next[target];
      return next;
    });
    if (target === 'spatial-stagger' || target === 'spatial-resize') {
      this.resetTimeline();
      this.queueFrame(() => this.refreshJourneyGeometry());
    }
    this.queueInspectorRefresh();
  }

  protected spatialResizeDuration(): number {
    const override = this.overrides()['spatial-resize'];
    if (override) {
      return Math.max(0, override.duration);
    }
    return this.motionReduced() ? 0 : this.duration() / this.speed();
  }

  protected onTimelineScrub(value: number): void {
    // Exception: slider-owned scrub — while the timeline is running the
    // clock owns the playhead (its own sets also emit valueChange), so only
    // user seeks while paused retarget the animations here.
    if (this.timelinePlaying()) {
      return;
    }
    this.stopClock();
    this.seekTimeline(value);
    this.statusKey.set('motion-lab.status.paused');
    this.queueInspectorRefresh();
  }

  protected exportProduction(): void {
    this.exportPreview.set(
      buildProductionReference({
        mode: this.mode(),
        spatial: this.spatial(),
        durationMs: Math.max(0, Math.round(this.duration())),
        easingCss: this.activeCurveCss(),
      }),
    );
    this.exportStatus.set('motion-lab.override.production');
    this.copyExportPreview();
  }

  protected exportExperimental(): void {
    this.exportPreview.set(
      buildExperimentalReference({
        mode: this.mode(),
        spatial: this.spatial(),
        durationMs: Math.max(0, Math.round(this.duration())),
        easingCss: this.activeCurveCss(),
      }),
    );
    this.exportStatus.set('motion-lab.override.experimental');
    this.copyExportPreview();
  }

  private copyExportPreview(): void {
    const code = this.exportPreview()?.code;
    if (!code) {
      return;
    }
    try {
      const clipboard = this.document.defaultView?.navigator?.clipboard;
      if (!clipboard || typeof clipboard.writeText !== 'function') {
        this.exportStatus.set('motion-lab.override.manual');
        return;
      }
      void clipboard.writeText(code).then(
        () => this.exportStatus.set('motion-lab.override.copied'),
        () => this.exportStatus.set('motion-lab.override.manual'),
      );
    } catch {
      this.exportStatus.set('motion-lab.override.manual');
    }
  }

  protected resolveStagger(): { duration: number; easing: string } {
    const override = this.overrides()['spatial-stagger'];
    return {
      duration: Math.max(0, override?.duration ?? this.duration()),
      easing: override?.easing ?? this.activeCurveCss(),
    };
  }

  protected staggerBarLeft(item: number): number {
    const total = this.timelineTotal();
    if (total <= 0) {
      return 0;
    }
    return (item * this.staggerStep() * 100) / total;
  }

  protected staggerBarWidth(): number {
    const total = this.timelineTotal();
    if (total <= 0) {
      return 0;
    }
    return (this.resolveStagger().duration * 100) / total;
  }

  protected staggerFillWidth(item: number): number {
    const duration = this.resolveStagger().duration;
    if (duration <= 0) {
      return 0;
    }
    return Math.max(
      0,
      Math.min(
        100,
        ((this.timelineElapsed() - item * this.staggerStep()) / duration) * 100,
      ),
    );
  }

  protected timelineCursorLeft(): number {
    const total = this.timelineTotal();
    if (total <= 0) {
      return 0;
    }
    return (this.timelineElapsed() / total) * 100;
  }

  protected refreshJourneyGeometry(): void {
    const root = this.labRoot()?.nativeElement;
    if (!root || this.mode() !== 'easing') {
      this.journeyRetryQueued = false;
      return;
    }
    const tracks = Array.from(
      root.querySelectorAll<HTMLElement>('.motion-lab__track'),
    );
    if (tracks.length === 0) {
      // Exception: single conditional stage — the easing tracks may not be
      // rendered yet on the mode switch frame; retry once they exist.
      if (!this.journeyRetryQueued) {
        this.journeyRetryQueued = true;
        this.queueFrame(() => {
          this.journeyRetryQueued = false;
          this.refreshJourneyGeometry();
        });
      }
      return;
    }
    const pct = Math.min(100, Math.max(10, this.journeyPct())) / 100;
    let firstDistance = 0;
    let measured = false;
    for (const track of tracks) {
      const mover = track.querySelector<HTMLElement>(
        '.motion-lab__easing-mover',
      );
      if (!mover) {
        continue;
      }
      if (track.clientWidth <= 0 || mover.offsetWidth <= 0) {
        continue;
      }
      measured = true;
      const usable = Math.max(0, track.clientWidth - mover.offsetWidth);
      const start = Math.round(usable * 0.18);
      const distance = Math.round(usable * 0.62 * pct);
      firstDistance = distance;
      track.dataset['start'] = String(start);
      track.dataset['distance'] = String(distance);
      track.style.setProperty(
        '--solaris-lab-origin',
        `${Math.round(start + mover.offsetWidth / 2)}px`,
      );
      track.style.setProperty('--solaris-lab-track-distance', `${distance}px`);
      const origin = track.querySelector<HTMLElement>(
        '.motion-lab__track-origin',
      );
      const dest = track.querySelector<HTMLElement>(
        '.motion-lab__track-destination',
      );
      if (origin) {
        origin.style.left = `${start}px`;
        origin.style.right = 'auto';
      }
      if (dest) {
        dest.style.left = `${start + distance}px`;
        dest.style.right = 'auto';
      }
      mover.style.left = `${start}px`;
    }
    if (!measured) {
      if (!this.journeyRetryQueued) {
        this.journeyRetryQueued = true;
        this.queueFrame(() => {
          this.journeyRetryQueued = false;
          this.refreshJourneyGeometry();
        });
      }
      return;
    }
    this.journeyPx.set(Math.round(firstDistance));
    const first = tracks[0];
    const note = root.querySelector<HTMLElement>('.motion-lab__stage-scale');
    if (first && note) {
      const trackRect = first.getBoundingClientRect();
      const baseRect = note.getBoundingClientRect();
      const mover = first.querySelector<HTMLElement>(
        '.motion-lab__easing-mover',
      );
      const half = (mover?.offsetWidth ?? 0) / 2;
      const start = Number(first.dataset['start'] ?? 0);
      const distance = Number(first.dataset['distance'] ?? 0);
      const left = trackRect.left - baseRect.left + start + half;
      note.style.setProperty('--solaris-lab-origin', `${left}px`);
      note.style.setProperty(
        '--solaris-lab-track-distance',
        `${left + distance}px`,
      );
    }
  }

  protected prepareTimeline(): void {
    for (const animation of this.timelineSet) {
      animation.cancel();
    }
    this.timelineSet = [];
    this.timelinePrepared = false;
    if (this.motionReduced()) {
      return;
    }
    const root = this.labRoot().nativeElement;
    const add = (
      element: Element | null,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions,
    ): void => {
      if (!element || typeof (element as HTMLElement).animate !== 'function') {
        return;
      }
      const animation = (element as HTMLElement).animate(keyframes, {
        ...options,
        fill: 'both',
      });
      animation.pause();
      animation.currentTime = 0;
      this.timelineSet.push(animation);
    };
    if (this.mode() === 'easing') {
      this.refreshJourneyGeometry();
      root
        .querySelectorAll<HTMLElement>('.motion-lab__easing-mover')
        .forEach((mover) => {
          const track = mover.parentElement;
          const distance = Number(track?.dataset['distance'] ?? Number.NaN);
          const fallback = Math.max(
            0,
            (track?.clientWidth ?? 0) - mover.offsetWidth,
          );
          const travel = Number.isFinite(distance) ? distance : fallback;
          mover.style.setProperty(
            '--solaris-lab-track-distance',
            `${travel}px`,
          );
          add(
            mover,
            [
              { '--solaris-lab-p': '0' } as unknown as Keyframe,
              { '--solaris-lab-p': '1' } as unknown as Keyframe,
            ],
            {
              duration: Math.max(0, this.duration()),
              easing: mover.dataset['easing'] ?? 'linear',
            },
          );
        });
    } else if (this.mode() === 'brand') {
      add(
        root.querySelector('.motion-lab__orbital-arcs'),
        [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }],
        {
          duration: MOTION_LAB_BRAND_DURATION,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
      );
    } else if (this.mode() === 'spatial' && this.spatial() === 'stagger') {
      const config = this.resolveStagger();
      root
        .querySelectorAll<HTMLElement>('.motion-lab__stagger-item')
        .forEach((item, index) => {
          add(
            item,
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: config.duration,
              delay: Math.min(index, 6) * this.staggerStep(),
              easing: config.easing,
            },
          );
        });
    }
    this.timelinePrepared = true;
  }

  protected playTimeline(): void {
    if (this.motionReduced()) {
      this.seekTimeline(this.timelineTotal(), { quiet: true });
      this.statusKey.set('motion-lab.status.reduced');
      this.queueInspectorRefresh();
      return;
    }
    const reversing =
      this.timelinePlaying() ||
      (this.mode() === 'easing' &&
        !this.easingForward &&
        this.timelinePrepared &&
        this.timelineElapsed() > 0);
    if (
      reversing &&
      this.mode() === 'easing' &&
      !this.easingForward &&
      this.timelinePrepared
    ) {
      this.rebuildEasingReturnLeg();
    } else if (!this.timelinePrepared) {
      this.seekTimeline(this.easingForward ? 0 : this.timelineTotal(), {
        quiet: true,
      });
    } else if (
      this.mode() === 'easing' &&
      !this.easingForward &&
      this.timelineElapsed() <= 0
    ) {
      this.seekTimeline(this.timelineTotal(), { quiet: true });
    } else if (
      this.timelineElapsed() >= this.timelineTotal() &&
      (this.mode() !== 'easing' || this.easingForward)
    ) {
      this.seekTimeline(0, { quiet: true });
    } else if (
      this.mode() === 'easing' &&
      this.easingForward &&
      this.timelineElapsed() <= 0 &&
      this.timelinePrepared
    ) {
      this.seekTimeline(0, { quiet: true });
    }
    if (this.mode() === 'easing') {
      this.paintEasingEnds(this.easingForward ? 1 : 0);
    }
    for (const animation of this.timelineSet) {
      try {
        animation.playbackRate = this.speed();
        animation.play();
      } catch {
        continue;
      }
    }
    this.timelinePlaying.set(true);
    this.statusKey.set('motion-lab.status.playing');
    this.queueInspectorRefresh();
    this.startClock();
  }

  private rebuildEasingReturnLeg(): void {
    const root = this.labRoot().nativeElement;
    const movers = Array.from(
      root.querySelectorAll<HTMLElement>('.motion-lab__easing-mover'),
    );
    for (const animation of this.timelineSet) {
      animation.cancel();
    }
    this.timelineSet = [];
    for (const mover of movers) {
      const computed = this.computedStyle(mover);
      const progress = Number.parseFloat(
        computed?.getPropertyValue('--solaris-lab-p').trim() ?? '',
      );
      const from = Number.isFinite(progress)
        ? Math.max(0, Math.min(1, progress))
        : 0;
      if (typeof mover.animate !== 'function') {
        continue;
      }
      const animation = mover.animate(
        [
          { '--solaris-lab-p': String(from) } as unknown as Keyframe,
          { '--solaris-lab-p': '0' } as unknown as Keyframe,
        ],
        {
          duration: Math.max(0, this.duration()),
          easing: mover.dataset['easing'] ?? 'linear',
          fill: 'both',
        },
      );
      animation.pause();
      animation.currentTime = 0;
      this.timelineSet.push(animation);
    }
    this.timelinePrepared = true;
    this.timelineElapsed.set(0);
  }

  protected seekTimeline(value: number, options?: { quiet?: boolean }): void {
    if (!this.canTimeline()) {
      return;
    }
    const total = this.timelineTotal();
    if (!this.timelinePrepared) {
      this.prepareTimeline();
    }
    const clamped = Math.max(0, Math.min(total, value));
    if (this.motionReduced()) {
      this.timelineElapsed.set(total);
      if (this.mode() === 'easing') {
        this.paintEasingEnds(1);
      }
      if (!options?.quiet) {
        this.queueInspectorRefresh();
      }
      return;
    }
    this.timelineElapsed.set(clamped);
    for (const animation of this.timelineSet) {
      try {
        animation.pause();
        animation.currentTime = clamped;
      } catch {
        continue;
      }
    }
    if (!options?.quiet) {
      this.queueInspectorRefresh();
    }
  }

  private resetTimeline(): void {
    this.stopClock();
    for (const animation of this.timelineSet) {
      animation.cancel();
    }
    this.timelineSet = [];
    this.timelinePrepared = false;
    this.timelineElapsed.set(0);
  }

  protected onSpeedChange(value: unknown): void {
    const next = typeof value === 'number' ? value : Number(value);
    this.speed.set(this.speeds.includes(next) ? next : 1);
    for (const animation of this.timelineSet) {
      try {
        animation.playbackRate = this.speed();
      } catch {
        continue;
      }
    }
    const flight = this.orbitalFlight;
    if (flight && flight.animation.playState === 'running') {
      try {
        flight.animation.playbackRate = this.speed();
      } catch {
        // Exception: no-empty-catch — a throwing playbackRate setter must not skip the inspector refresh below.
      }
    }
    this.queueInspectorRefresh();
  }

  protected onDialInput(): void {
    if (this.mode() === 'easing') {
      this.queueFrame(() => this.refreshJourneyGeometry());
    }
    this.queueInspectorRefresh();
  }

  protected onDurationCommit(): void {
    this.duration.set(Math.min(800, Math.max(100, this.duration())));
    this.resetTimeline();
    this.queueFrame(() => this.refreshJourneyGeometry());
    this.queueInspectorRefresh();
  }

  protected onJourneyCommit(): void {
    this.journeyPct.set(Math.min(100, Math.max(10, this.journeyPct())));
    this.resetTimeline();
    this.queueFrame(() => this.refreshJourneyGeometry());
    this.queueInspectorRefresh();
  }

  private startClock(): void {
    const view = this.document.defaultView;
    if (this.timelineFrame !== null) {
      view?.cancelAnimationFrame?.(this.timelineFrame);
      this.timelineFrame = null;
    }
    if (!view || typeof view.requestAnimationFrame !== 'function') {
      this.finishClockAtEnd();
      return;
    }
    const step = (): void => {
      if (!this.timelinePlaying()) {
        this.timelineFrame = null;
        return;
      }
      let sampled: number | null = null;
      for (const animation of this.timelineSet) {
        const current = Number(animation.currentTime ?? Number.NaN);
        if (Number.isFinite(current)) {
          sampled = sampled === null ? current : Math.max(sampled, current);
        }
      }
      if (sampled !== null) {
        this.timelineElapsed.set(
          Math.max(0, Math.min(this.timelineTotal(), sampled)),
        );
      }
      const finished =
        this.timelineSet.length > 0 &&
        this.timelineSet.every(
          (animation) => animation.playState === 'finished',
        );
      if (finished) {
        this.stopClock();
        this.statusKey.set('motion-lab.status.settled');
        this.queueInspectorRefresh();
        return;
      }
      this.timelineFrame = view.requestAnimationFrame(step);
    };
    this.timelineFrame = view.requestAnimationFrame(step);
  }

  private finishClockAtEnd(): void {
    this.seekTimeline(this.timelineTotal(), { quiet: true });
    this.timelinePlaying.set(false);
    this.statusKey.set('motion-lab.status.settled');
    this.queueInspectorRefresh();
  }

  private stopClock(): void {
    this.timelinePlaying.set(false);
    const view = this.document.defaultView;
    if (this.timelineFrame !== null && view) {
      view.cancelAnimationFrame?.(this.timelineFrame);
      this.timelineFrame = null;
    }
  }

  protected paintEasingEnds(value: number): void {
    this.labRoot()
      .nativeElement.querySelectorAll<HTMLElement>('.motion-lab__easing-mover')
      .forEach((mover) =>
        mover.style.setProperty('--solaris-lab-p', String(value)),
      );
  }

  private trackAnimations(animations: readonly Animation[]): void {
    const generation = ++this.animationGeneration;
    this.finishTrackedAnimations(animations, generation);
  }

  private finishTrackedAnimations(
    animations: readonly Animation[],
    generation: number,
  ): void {
    this.statusKey.set(
      animations.length > 0
        ? 'motion-lab.status.playing'
        : 'motion-lab.status.settled',
    );
    this.queueInspectorRefresh();
    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => {
      if (generation !== this.animationGeneration) {
        return;
      }
      this.statusKey.set('motion-lab.status.settled');
      this.refreshInspector();
    });
  }

  private cancelStageAnimations(): void {
    this.animationGeneration += 1;
    this.orbitalFlight = null;
    const root = this.labRoot()?.nativeElement;
    root
      ?.querySelectorAll<HTMLElement | SVGElement>('*')
      .forEach((element) =>
        this.stageAnimations(element).forEach((animation) =>
          animation.cancel(),
        ),
      );
  }

  private refreshInspector(): void {
    const root = this.labRoot().nativeElement;
    const rootStyle = this.computedStyle(root);
    if (!rootStyle) {
      this.inspectorEntries.set([]);
      return;
    }
    const entries: MotionLabInspectorEntry[] = [];
    const captionFor = (labelKey: string, captionKey?: string): string =>
      this.translate(
        captionKey ??
          `motion-lab.inspector.caption.${labelKey.split('.').pop() ?? labelKey}`,
      );
    const production = (
      labelKey: string,
      token: string,
      style = rootStyle,
    ): void => {
      entries.push({
        kind: 'production',
        label: this.translate(labelKey),
        caption: captionFor(labelKey),
        value: `${token} = ${style.getPropertyValue(token).trim() || '—'}`,
      });
    };
    const effective = (
      labelKey: string,
      value: string,
      captionKey?: string,
    ): void => {
      entries.push({
        kind: 'effective',
        label: this.translate(labelKey),
        caption: captionFor(labelKey, captionKey),
        value: value || '—',
      });
    };
    const override = (labelKey: string, value: string): void => {
      entries.push({
        kind: 'override',
        label: this.translate(labelKey),
        caption: captionFor(labelKey),
        value,
      });
    };
    const experimental = (labelKey: string, value: string): void => {
      entries.push({
        kind: 'experimental',
        label: this.translate(labelKey),
        caption: captionFor(labelKey),
        value,
      });
    };

    if (this.mode() === 'profiles') {
      production(
        'motion-lab.inspector.label.entranceToken',
        '--solaris-motion-duration-enter',
      );
      root
        .querySelectorAll<HTMLElement>('.motion-lab__profile-card')
        .forEach((card) => {
          const style = this.computedStyle(card);
          const profile = card.dataset['profile'] as MotionLabProfile;
          if (!style) {
            return;
          }
          effective(
            'motion-lab.option.profile.' + profile,
            [
              style.getPropertyValue('--solaris-motion-duration-enter').trim(),
              style
                .getPropertyValue('--solaris-motion-spatial-distance')
                .trim(),
              style.getPropertyValue('--solaris-motion-stagger-step').trim(),
            ].join(' · '),
            'motion-lab.inspector.caption.profileParams',
          );
        });
      override('motion-lab.inspector.label.playback', `${this.speed()}×`);
    }

    if (this.mode() === 'easing') {
      const preset = this.easings.find(
        (item) => item.name === this.selectedEasing(),
      );
      if (preset) {
        production('motion-lab.inspector.label.easingToken', preset.token);
      }
      const mover = root.querySelector<HTMLElement>(
        '.motion-lab__easing-mover',
      );
      const timing =
        this.stageAnimations(mover)[0]?.effect?.getTiming?.() ?? null;
      effective(
        'motion-lab.inspector.label.runningTiming',
        timing ? `${String(timing.duration)}ms · ${timing.easing}` : '—',
      );
      override(
        'motion-lab.inspector.label.labTiming',
        `${this.duration()}ms · ${this.speed()}×`,
      );
      if (this.selectedEasing() === 'custom') {
        experimental(
          'motion-lab.inspector.label.customCurve',
          this.activeCurveCss(),
        );
      }
    }

    if (this.mode() === 'interactions') {
      production(
        'motion-lab.inspector.label.stateToken',
        '--solaris-motion-duration-state',
      );
      const control = this.translate(
        'motion-lab.option.interaction.' + this.interaction(),
      );
      const interactionState =
        this.interaction() === 'button'
          ? this.translate(
              'motion-lab.option.buttonState.' + this.buttonState(),
            )
          : this.interaction() === 'switch'
            ? this.translate(
                this.switchChecked()
                  ? 'motion-lab.interaction.on'
                  : 'motion-lab.interaction.off',
              )
            : this.translate('motion-lab.interaction.' + this.selectedPeriod());
      effective(
        'motion-lab.inspector.label.componentState',
        `${control} · ${interactionState}`,
      );
    }

    if (this.mode() === 'presence') {
      production(
        'motion-lab.inspector.label.enterToken',
        '--solaris-motion-duration-enter',
      );
      production(
        'motion-lab.inspector.label.exitToken',
        '--solaris-motion-duration-exit',
      );
      // Exception: out-of-root read — the popover panel renders in the overlay layer, not under labRoot.
      const target =
        this.presence() === 'popover'
          ? this.document.querySelector<HTMLElement>(
              '[data-testid="presence-popover-panel"]',
            )
          : root.querySelector<HTMLElement>(
              '[data-testid="presence-expand"] .solaris-collapsible__panel',
            );
      effective(
        'motion-lab.inspector.label.surfaceMotion',
        this.animationReadout(target),
      );
    }

    if (this.mode() === 'spatial') {
      production(
        'motion-lab.inspector.label.spatialToken',
        '--solaris-motion-duration-spatial',
      );
      const activeOverride =
        this.spatial() === 'resize'
          ? this.overrides()['spatial-resize']
          : this.overrides()['spatial-stagger'];
      if (activeOverride) {
        override(
          'motion-lab.inspector.label.labTiming',
          `${activeOverride.duration}ms · ${activeOverride.easing}`,
        );
      }
      const target =
        this.spatial() === 'resize'
          ? root.querySelector<HTMLElement>('.motion-lab__spatial-grid')
          : root.querySelector<HTMLElement>('.motion-lab__stagger-item');
      effective(
        'motion-lab.inspector.label.spatialMotion',
        this.animationReadout(target),
      );
      override('motion-lab.inspector.label.playback', `${this.speed()}×`);
      experimental(
        'motion-lab.inspector.label.spatialStudy',
        this.translate('motion-lab.option.spatial.' + this.spatial()),
      );
    }

    if (this.mode() === 'brand') {
      production(
        'motion-lab.inspector.label.brandDuration',
        '--solaris-motion-duration-expressive',
      );
      production(
        'motion-lab.inspector.label.brandEasing',
        '--solaris-motion-easing-fluid',
      );
      effective(
        'motion-lab.inspector.label.runningTiming',
        this.animationReadout(
          root.querySelector<SVGElement>('.motion-lab__orbital-arcs'),
        ),
      );
      override('motion-lab.inspector.label.playback', `${this.speed()}×`);
    }

    this.inspectorEntries.set(entries);
  }

  private animationReadout(target: HTMLElement | SVGElement | null): string {
    const animation = this.stageAnimations(target)[0];
    const timing = animation?.effect?.getTiming?.();
    if (timing) {
      return `${String(timing.duration)}ms · ${timing.easing}`;
    }
    return this.transitionReadout(target);
  }

  private transitionReadout(target: HTMLElement | SVGElement | null): string {
    const style = target ? this.computedStyle(target) : null;
    if (!style) {
      return '—';
    }
    const properties = style.transitionProperty;
    const duration = style.transitionDuration;
    const easing = style.transitionTimingFunction;
    if (duration === '' || duration === '0s') {
      return '—';
    }
    return `${properties} · ${duration} · ${easing}`;
  }

  private computedStyle(element: Element): CSSStyleDeclaration | null {
    return this.document.defaultView?.getComputedStyle(element) ?? null;
  }

  private translate(key: string): string {
    return this.translateService.translate(key);
  }

  private queueFrame(callback: () => void): void {
    const view = this.document.defaultView;
    if (!view || typeof view.requestAnimationFrame !== 'function') {
      return;
    }
    const id = view.requestAnimationFrame(() => {
      this.rafIds.delete(id);
      callback();
    });
    this.rafIds.add(id);
  }

  private mediaQuery(): MediaQueryList | null {
    const view = this.document.defaultView;
    if (!view || typeof view.matchMedia !== 'function') {
      return null;
    }
    return view.matchMedia('(prefers-reduced-motion: reduce)');
  }

  private stageAnimations(target: Element | null | undefined): Animation[] {
    if (!target || typeof target.getAnimations !== 'function') {
      return [];
    }
    return Array.from(target.getAnimations());
  }
}
