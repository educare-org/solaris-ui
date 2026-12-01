import { describe, expect, it, vi, afterEach } from 'vitest';

import { XhrFileUploadHandler } from '../service/xhr-file-upload.handler';
import type { SolarisFileUploadOptions } from '../model/file-upload.types';

class FakeUpload {
  listeners = new Map<string, ((event: Partial<ProgressEvent>) => void)[]>();

  addEventListener(
    type: string,
    listener: (event: Partial<ProgressEvent>) => void,
  ): void {
    const current = this.listeners.get(type) ?? [];
    current.push(listener);
    this.listeners.set(type, current);
  }

  emit(type: string, event: Partial<ProgressEvent> = {}): void {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }
}

class FakeXhr {
  static instances: FakeXhr[] = [];
  upload = new FakeUpload();
  listeners = new Map<string, (() => void)[]>();
  status = 200;
  responseText = '';
  headers = new Map([['Content-Type', 'application/json']]);
  withCredentials = false;
  timeout = 0;
  sentBody: unknown = null;
  requestHeaders: Record<string, string> = {};

  constructor() {
    FakeXhr.instances.push(this);
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  open(): void {}
  send(body: unknown): void {
    this.sentBody = body;
  }

  abort(): void {
    this.emit('abort');
  }

  setRequestHeader(name: string, value: string): void {
    this.requestHeaders[name] = value;
  }

  getResponseHeader(name: string): string | null {
    return this.headers.get(name) ?? null;
  }

  addEventListener(type: string, listener: () => void): void {
    const current = this.listeners.get(type) ?? [];
    current.push(listener);
    this.listeners.set(type, current);
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  removeEventListener(): void {}

  emit(type: string): void {
    for (const listener of this.listeners.get(type) ?? []) listener();
  }
}

function options(
  overrides: Partial<SolarisFileUploadOptions> = {},
): SolarisFileUploadOptions {
  return {
    url: 'https://example.com/upload',
    signal: new AbortController().signal,
    onProgress: () => undefined,
    ...overrides,
  };
}

describe('XhrFileUploadHandler branches', () => {
  const RealXhr = globalThis.XMLHttpRequest;

  afterEach(() => {
    vi.unstubAllGlobals();
    FakeXhr.instances = [];
    globalThis.XMLHttpRequest = RealXhr;
  });

  function useFake(): void {
    globalThis.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
  }

  it('rejects non-http upload urls', async () => {
    const handler = new XhrFileUploadHandler();
    await expect(
      handler.upload(new File(['x'], 'a.png'), options({ url: 'ftp://x/y' })),
    ).rejects.toThrow('http or https');
  });

  it('rejects immediately when the signal is already aborted', async () => {
    useFake();
    const controller = new AbortController();
    controller.abort();
    const handler = new XhrFileUploadHandler();
    await expect(
      handler.upload(
        new File(['x'], 'a.png'),
        options({ signal: controller.signal }),
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('resolves http urls from json responses', async () => {
    useFake();
    const handler = new XhrFileUploadHandler();
    const seen: number[] = [];
    const pending = handler.upload(
      new File(['x'], 'a.png'),
      options({ onProgress: (value) => seen.push(value) }),
    );
    const xhr = FakeXhr.instances[0];
    xhr.upload.emit('progress', {
      lengthComputable: true,
      loaded: 50,
      total: 100,
    });
    xhr.upload.emit('progress', {
      lengthComputable: false,
      loaded: 10,
      total: 0,
    });
    xhr.responseText = JSON.stringify({ url: 'https://cdn.example.com/a.png' });
    xhr.status = 201;
    xhr.emit('load');
    await expect(pending).resolves.toEqual({
      url: 'https://cdn.example.com/a.png',
    });
    expect(seen).toContain(100);
  });

  it('rejects failed statuses and network errors', async () => {
    useFake();
    const handler = new XhrFileUploadHandler();
    const failed = handler.upload(new File(['x'], 'a.png'), options());
    FakeXhr.instances[0].status = 500;
    FakeXhr.instances[0].emit('load');
    await expect(failed).rejects.toThrow('status 500');
    const broken = handler.upload(new File(['x'], 'a.png'), options());
    FakeXhr.instances[1].emit('error');
    await expect(broken).rejects.toThrow('network error');
  });

  it('rejects timeouts and request aborts', async () => {
    useFake();
    const handler = new XhrFileUploadHandler();
    const timed = handler.upload(
      new File(['x'], 'a.png'),
      options({ timeoutMs: 50 }),
    );
    FakeXhr.instances[0].emit('timeout');
    await expect(timed).rejects.toMatchObject({ name: 'TimeoutError' });
    expect(FakeXhr.instances[0].timeout).toBe(50);
    const controller = new AbortController();
    const abortable = handler.upload(
      new File(['x'], 'a.png'),
      options({
        signal: controller.signal,
        withCredentials: true,
        headers: { 'X-Test': '1' },
      }),
    );
    controller.abort();
    FakeXhr.instances[1].emit('abort');
    await expect(abortable).rejects.toMatchObject({ name: 'AbortError' });
    expect(FakeXhr.instances[1].withCredentials).toBe(true);
    expect(FakeXhr.instances[1].requestHeaders['X-Test']).toBe('1');
  });

  it('returns empty responses for non-json or invalid payloads', async () => {
    useFake();
    const handler = new XhrFileUploadHandler();
    const plain = handler.upload(new File(['x'], 'a.png'), options());
    const first = FakeXhr.instances[0];
    first.headers.set('Content-Type', 'text/plain');
    first.emit('load');
    await expect(plain).resolves.toEqual({});
    const invalid = handler.upload(new File(['x'], 'a.png'), options());
    const second = FakeXhr.instances[1];
    second.responseText = JSON.stringify({ url: 'notaurl' });
    second.emit('load');
    await expect(invalid).resolves.toEqual({});
    const malformed = handler.upload(new File(['x'], 'a.png'), options());
    const third = FakeXhr.instances[2];
    third.responseText = '{oops';
    third.emit('load');
    await expect(malformed).resolves.toEqual({});
  });
});
