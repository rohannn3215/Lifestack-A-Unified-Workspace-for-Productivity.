import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PortalLoaderService {
  readonly visible = signal<boolean>(false);
  readonly message = signal<string>('Entering your workspace...');

  private shownAt = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  show(message = 'Entering your workspace...'): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    this.message.set(message);
    this.shownAt = Date.now();
    this.visible.set(true);
  }

  hideAfterMinDelay(minMs = 750): void {
    if (!this.visible()) {
      return;
    }
    const elapsed = Date.now() - this.shownAt;
    const remaining = Math.max(0, minMs - elapsed);
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
    }
    this.hideTimer = setTimeout(() => {
      this.visible.set(false);
      this.hideTimer = null;
    }, remaining);
  }
}
