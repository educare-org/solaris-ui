import { APP_ID, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisIconInstanceIds } from '../service/solaris-icon-id';

describe('SolarisIconInstanceIds', () => {
  it('should scope the prefix to the configured APP_ID with a deterministic sequence', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'alpha' }],
    });

    const ids = TestBed.inject(SolarisIconInstanceIds);

    expect(ids.next()).toBe('solaris-icon-alpha-1');
    expect(ids.next()).toBe('solaris-icon-alpha-2');
    expect(ids.next()).toBe('solaris-icon-alpha-3');
  });

  it('should produce distinct prefixes for distinct APP_ID values', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'app-one' }],
    });
    const first = TestBed.inject(SolarisIconInstanceIds).next();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'app-two' }],
    });
    const second = TestBed.inject(SolarisIconInstanceIds).next();

    expect(first).toBe('solaris-icon-app-one-1');
    expect(second).toBe('solaris-icon-app-two-1');
    expect(first).not.toBe(second);
  });

  it('should sanitize unsafe APP_ID characters in the prefix', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'my app@demo!' }],
    });

    const id = TestBed.inject(SolarisIconInstanceIds).next();

    expect(id).toBe('solaris-icon-my-app-demo--1');
    expect(id).not.toMatch(/[ @!]/);
  });

  it('should fall back to the ng prefix for an empty APP_ID', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: '' }],
    });

    expect(TestBed.inject(SolarisIconInstanceIds).next()).toBe(
      'solaris-icon-ng-1',
    );
  });

  it('should fall back to the ng prefix without a configured APP_ID', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: undefined }],
    });

    expect(TestBed.inject(SolarisIconInstanceIds).next()).toBe(
      'solaris-icon-ng-1',
    );
  });

  it('should keep counters isolated per injector', () => {
    const first = Injector.create({
      providers: [
        { provide: APP_ID, useValue: 'isolated' },
        SolarisIconInstanceIds,
      ],
    }).get(SolarisIconInstanceIds);
    const second = Injector.create({
      providers: [
        { provide: APP_ID, useValue: 'isolated' },
        SolarisIconInstanceIds,
      ],
    }).get(SolarisIconInstanceIds);

    expect(first.next()).toBe('solaris-icon-isolated-1');
    expect(first.next()).toBe('solaris-icon-isolated-2');
    expect(second.next()).toBe('solaris-icon-isolated-1');
  });
});
