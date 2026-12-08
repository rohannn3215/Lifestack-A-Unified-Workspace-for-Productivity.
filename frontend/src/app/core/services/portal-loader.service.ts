import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PortalLoaderService {
  readonly visible = signal<boolean>(false);
  readonly closing = signal<boolean>(false);
  readonly message = signal<string>('Preparing your workspace...');

  private shownAt = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private fadeTimer: ReturnType<typeof setTimeout> | null = null;

  show(message = 'Preparing your workspace...'): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    if (this.fadeTimer) {
      clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.closing.set(false);
    this.message.set(message);
    this.shownAt = Date.now();
    this.visible.set(true);
  }

  hideAfterMinDelay(minMs = 1800): void {
    if (!this.visible()) {
      return;
    }
    const elapsed = Date.now() - this.shownAt;
    const remaining = Math.max(0, minMs - elapsed);

    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
    }
    this.hideTimer = setTimeout(() => {
      this.closing.set(true);
      this.fadeTimer = setTimeout(() => {
        this.visible.set(false);
        this.closing.set(false);
        this.fadeTimer = null;
      }, 300);
      this.hideTimer = null;
    }, remaining);
  }
}
