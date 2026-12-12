import { Injectable, inject, APP_ID } from '@angular/core';

function sanitizeAppId(appId: string): string {
  const sanitized = appId.replace(/[^a-zA-Z0-9_-]/g, '-');
  return sanitized === '' ? 'ng' : sanitized;
}

@Injectable({ providedIn: 'root' })
export class SolarisIconInstanceIds {
  private counter = 0;
  private readonly prefix: string;

  constructor() {
    const appId = inject(APP_ID, { optional: true }) as string | null;
    this.prefix = `solaris-icon-${sanitizeAppId(appId ?? 'ng')}`;
  }

  next(): string {
    this.counter += 1;
    return `${this.prefix}-${this.counter}`;
  }
}
