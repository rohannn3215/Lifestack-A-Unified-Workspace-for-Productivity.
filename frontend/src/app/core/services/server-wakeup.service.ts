import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { HealthService } from './health.service';

export interface WakeupOptions {
  allowCancel?: boolean;
  silentGraceMs?: number;
  readyMessage?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ServerWakeupService {
  private readonly healthService = inject(HealthService);

  readonly visible = signal(false);
  readonly closing = signal(false);
  readonly phase = signal<'waking' | 'ready'>('waking');
  readonly elapsedSeconds = signal(0);
  readonly attempt = signal(0);
  readonly canCancel = signal(false);
  readonly readyMessage = signal('Server is awake! Taking you to Sign In...');

  readonly headline = computed(() =>
    this.phase() === 'ready' ? 'Server is up!' : 'Wait..! Server is getting up'
  );

  readonly subtitle = computed(() => {
    if (this.phase() === 'ready') {
      return this.readyMessage();
    }
    const sec = this.elapsedSeconds();
    if (sec < 8) {
      return 'Waking up the backend server from sleep mode...';
    }
    if (sec < 24) {
      return 'Starting Spring Boot services and database connection...';
    }
    if (sec < 48) {
      return 'Free-tier cold starts usually take 25–50 seconds. Almost ready...';
    }
    return 'Still booting up — automatically retrying until the server responds...';
  });

  private activePromise: Promise<boolean> | null = null;
  private cancelled = false;
  private elapsedTimer: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private graceTimer: ReturnType<typeof setTimeout> | null = null;
  private fadeTimer: ReturnType<typeof setTimeout> | null = null;
  private activeResolver: ((ok: boolean) => void) | null = null;

  ensureServerAwake(options: WakeupOptions = {}): Promise<boolean> {
    if (this.healthService.isRecentlyOnline(45_000)) {
      return Promise.resolve(true);
    }

    if (this.activePromise) {
      return this.activePromise;
    }

    const allowCancel = options.allowCancel ?? false;
    const silentGraceMs = options.silentGraceMs ?? 350;
    this.readyMessage.set(
      options.readyMessage ?? 'Server is awake! Taking you to Sign In...'
    );
    this.canCancel.set(allowCancel);
    this.cancelled = false;
    this.closing.set(false);
    this.phase.set('waking');
    this.elapsedSeconds.set(0);
    this.attempt.set(0);

    if (this.fadeTimer) {
      clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    this.activePromise = new Promise<boolean>((resolve) => {
      this.activeResolver = resolve;

      if (silentGraceMs <= 0) {
        this.showOverlay();
      } else {
        this.graceTimer = setTimeout(() => {
          this.graceTimer = null;
          if (!this.cancelled && this.activePromise) {
            this.showOverlay();
          }
        }, silentGraceMs);
      }

      void this.pollLoop();
    });

    return this.activePromise;
  }

  cancel(): void {
    if (!this.canCancel() || !this.activePromise) {
      return;
    }
    this.cancelled = true;
    this.cleanupTimers();
    this.hideImmediately();
    const resolve = this.activeResolver;
    this.activeResolver = null;
    this.activePromise = null;
    resolve?.(false);
  }

  private showOverlay(): void {
    if (this.visible()) {
      return;
    }
    this.closing.set(false);
    this.visible.set(true);
    this.elapsedSeconds.set(0);
    this.elapsedTimer = setInterval(() => {
      this.elapsedSeconds.update((s) => s + 1);
    }, 1000);
  }

  private async pollLoop(): Promise<void> {
    while (!this.cancelled) {
      this.attempt.update((a) => a + 1);
      const isUp = await firstValueFrom(this.healthService.pingOnce(6500));

      if (this.cancelled) {
        return;
      }

      if (isUp) {
        this.completeSuccess();
        return;
      }

      // If the very first ping failed quickly (e.g. connection refused / 502/503),
      // reveal the wake-up UI right away instead of waiting out the grace timer.
      if (this.graceTimer) {
        clearTimeout(this.graceTimer);
        this.graceTimer = null;
        this.showOverlay();
      }

      await this.waitMs(2200);
    }
  }

  private completeSuccess(): void {
    this.cleanupTimers();
    this.canCancel.set(false);
    const wasVisible = this.visible();

    if (!wasVisible) {
      const resolve = this.activeResolver;
      this.activeResolver = null;
      this.activePromise = null;
      resolve?.(true);
      return;
    }

    this.phase.set('ready');
    setTimeout(() => {
      this.closing.set(true);
      this.fadeTimer = setTimeout(() => {
        this.visible.set(false);
        this.closing.set(false);
        this.fadeTimer = null;
        const resolve = this.activeResolver;
        this.activeResolver = null;
        this.activePromise = null;
        resolve?.(true);
      }, 280);
    }, 550);
  }

  private waitMs(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.retryTimer = setTimeout(() => {
        this.retryTimer = null;
        resolve();
      }, ms);
    });
  }

  private cleanupTimers(): void {
    if (this.graceTimer) {
      clearTimeout(this.graceTimer);
      this.graceTimer = null;
    }
    if (this.elapsedTimer) {
      clearInterval(this.elapsedTimer);
      this.elapsedTimer = null;
    }
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private hideImmediately(): void {
    this.closing.set(true);
    this.fadeTimer = setTimeout(() => {
      this.visible.set(false);
      this.closing.set(false);
      this.fadeTimer = null;
    }, 220);
  }
}
