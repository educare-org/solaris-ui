import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';

import { SolarisFileUploadComponent } from '../component/file-upload.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

function getTestTranslations() {
  return {
    'solaris.file-upload.dropzone': 'Drop files',
    'solaris.file-upload.browse': 'Browse',
    'solaris.file-upload.up-to': 'Up to {size}',
    'custom.dropzone': 'Drop it',
    'custom.browse': 'Pick it',
  };
}

@Component({
  standalone: true,
  imports: [SolarisFileUploadComponent],
  template: `
    <solaris-file-upload
      dropzoneLabel="Drop here"
      browseLabel="Browse files"
      dropActiveLabel="Release"
      dropzoneHint="PNG only"
      urlLabel="Link"
      urlPlaceholder="https://"
      urlAddLabel="Add link"
      avatarLabel="Photo"
      avatarHeadline="Face"
      avatarBrowse="Choose"
      appearance="minimal"
      accept="image/*,.pdf"
      [maxSize]="2048"
    />
  `,
})
class TextsHost {}

@Component({
  standalone: true,
  imports: [SolarisFileUploadComponent],
  template: `
    <solaris-file-upload
      dropzoneLabelKey="custom.dropzone"
      browseLabelKey="custom.browse"
    />
  `,
})
class KeysHost {}

@Component({
  standalone: true,
  imports: [SolarisFileUploadComponent],
  template: ` <solaris-file-upload accept="image/*,.pdf" [maxSize]="2048" /> `,
})
class HintsHost {}

describe('SolarisFileUploadComponent labels', () => {
  function setup<T>(host: new () => T) {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': getTestTranslations() } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    const instance = fixture.debugElement.query(By.css('solaris-file-upload'))
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    return { fixture, instance };
  }

  it('resolves direct texts with service fallbacks', () => {
    const { instance } = setup(TextsHost);
    expect(instance['dropzoneLabelText']()).toBe('Drop here');
    expect(instance['browseLabelText']()).toBe('Browse files');
    expect(instance['dropActiveLabelText']()).toBe('Release');
    expect(instance['dropzoneHintText']()).toBe('PNG only');
    expect(instance['urlLabelText']()).toBe('Link');
    expect(instance['urlPlaceholderText']()).toBe('https://');
    expect(instance['urlAddText']()).toBe('Add link');
    expect(instance['avatarLabelText']()).toBe('Photo');
    expect(instance['avatarHeadlineText']()).toBe('Face');
    expect(instance['avatarBrowseText']()).toBe('Choose');
    expect(instance['urlInputAppearance']()).toBe('outline');
  });

  it('resolves key-based labels through the service', () => {
    const { instance } = setup(KeysHost);
    expect(instance['dropzoneLabelText']()).toBe('Drop it');
    expect(instance['browseLabelText']()).toBe('Pick it');
  });

  it('summarizes accepted types and size limits', () => {
    const { instance } = setup(HintsHost);
    const hint = instance['dropzoneHintText']() as string;
    expect(hint).toContain('image');
    expect(hint).toContain('Up to');
    expect(instance['avatarSupportsText']()).toContain('PDF');
  });

  it('focuses the trigger when present', () => {
    const { fixture, instance } = setup(TextsHost);
    const focus = vi.fn();
    const trigger = fixture.nativeElement.querySelector(
      '.solaris-file-upload__dropzone, .solaris-file-upload__trigger, .solaris-file-upload__avatar, .solaris-file-upload__field',
    ) as HTMLElement | null;
    if (trigger) {
      vi.spyOn(trigger, 'focus').mockImplementation(focus);
    }
    instance['focus']();
    if (trigger) {
      expect(focus).toHaveBeenCalled();
    }
  });
});
