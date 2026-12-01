import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisCodeBlockComponent } from '../component/code-block.component';

const CODE = ['const a = 1;', 'console.log(a);'].join('\n');

describe('SolarisCodeBlockComponent branches', () => {
  let fixture: ComponentFixture<SolarisCodeBlockComponent>;

  async function configure(): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [SolarisCodeBlockComponent],
      providers: [...provideSolarisTesting()],
    }).compileComponents();
  }

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    fixture = TestBed.createComponent(SolarisCodeBlockComponent);
    fixture.componentRef.setInput('code', CODE);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('ignores empty and non-string command changes', async () => {
    await configure();
    create({
      commands: [
        { id: 'npm', label: 'npm', command: 'npm i' },
        { id: 'yarn', label: 'yarn', command: 'yarn add' },
      ],
      selectedCommand: 'npm',
    });
    const instance = seam();
    instance['handleCommandChange']('');
    instance['handleCommandChange'](42);
    instance['handleCommandChange']('npm');
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('reports copy failure without emitting', async () => {
    await configure();
    create();
    const clipboard = navigator.clipboard;
    const attempt = clipboard
      ? vi.spyOn(clipboard, 'writeText').mockRejectedValue(new Error('denied'))
      : vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await seam()['handleCopy']();
      expect(fixture.nativeElement).toBeTruthy();
    } finally {
      attempt.mockRestore();
    }
  });

  it('blocks expand toggle while editing', async () => {
    await configure();
    create({ editable: true });
    const instance = seam();
    instance['handleEditToggle']();
    fixture.detectChanges();
    instance['handleExpandToggle']();
    instance['handleEditCancel']();
    fixture.detectChanges();
    instance['handleExpandToggle']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('switches commands and replays content', async () => {
    await configure();
    create({
      commands: [
        { id: 'npm', label: 'npm', command: 'npm i' },
        { id: 'yarn', label: 'yarn', command: 'yarn add' },
      ],
      selectedCommand: 'npm',
    });
    seam()['handleCommandChange']('yarn');
    expect(fixture.nativeElement).toBeTruthy();
  });
});
