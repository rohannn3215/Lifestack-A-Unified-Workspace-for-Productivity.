import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Database, LogOut, LucideAngularModule, RefreshCw, User } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { BackupStatus } from '../../core/models/lifestack.models';
import { SystemApiService } from '../../core/services/system-api.service';
import { TabCacheStore } from '../../core/services/tab-cache.store';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Account Section (Minimal Hairline Layout) -->
      @if (authService.currentUser(); as user) {
        <section class="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div class="flex items-center gap-3.5">
            <div class="flex h-10 w-10 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent-hover">
              <lucide-icon [img]="userIcon" class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-base font-semibold tracking-tight text-ink">
                {{ user.displayName || 'Authorized Account' }}
              </h2>
              <p class="font-mono text-xs text-ink-muted">{{ user.email }}</p>
            </div>
          </div>

          <button
            type="button"
            (click)="authService.logout()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-all duration-200 hover:border-rose-500/40 hover:text-rose-500"
          >
            <lucide-icon [img]="logoutIcon" class="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </section>
      }

      <!-- Local Backup Database Sync Section -->
      <section class="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div class="flex items-start gap-3.5">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-elevated text-accent">
            <lucide-icon [img]="databaseIcon" class="h-4 w-4" />
          </div>
          <div>
            <p class="text-sm font-semibold text-ink">Local Backup Database Sync</p>
            @if (backupStatus(); as status) {
              <p class="mt-0.5 text-xs text-ink-muted">
                @if (status.enabled) {
                  Syncing deployed DB to <span class="font-mono text-ink">{{ status.targetDatabase }}</span>
                } @else {
                  Inactive in this runtime (enable <span class="font-mono">BACKUP_DATABASE_URL</span> locally to mirror Neon)
                }
              </p>
              <div class="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-ink-faint">
                <span>Status: <strong class="text-ink">{{ status.status }}</strong></span>
                @if (status.lastSyncAt) {
                  <span>Last synced: {{ status.lastSyncAt | date: 'MMM d, y · h:mm a' }} ({{ status.lastSyncedRows }} rows)</span>
                }
                @if (status.lastError) {
                  <span class="text-rose-400">{{ status.lastError }}</span>
                }
              </div>
            } @else {
              <p class="mt-0.5 text-xs text-ink-muted">Checking backup sync status...</p>
            }
          </div>
        </div>

        @if (backupStatus()?.enabled) {
          <button
            type="button"
            (click)="syncNow()"
            [disabled]="syncing()"
            class="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-accent/25 disabled:opacity-50"
          >
            <lucide-icon [img]="syncIcon" class="h-3.5 w-3.5" [class.animate-spin]="syncing()" />
            <span>{{ syncing() ? 'Syncing...' : 'Sync Backup Now' }}</span>
          </button>
        }
      </section>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly systemApi = inject(SystemApiService);
  private readonly tabCache = inject(TabCacheStore);

  readonly userIcon = User;
  readonly logoutIcon = LogOut;
  readonly databaseIcon = Database;
  readonly syncIcon = RefreshCw;

  readonly backupStatus = signal<BackupStatus | null>(null);
  readonly syncing = signal(false);

  ngOnInit(): void {
    const cached = this.tabCache.get<BackupStatus>('system:backup-status');
    if (cached) {
      this.backupStatus.set(cached);
    }
    this.systemApi.getBackupStatus().subscribe({
      next: (status) => {
        this.tabCache.set('system:backup-status', status);
        this.backupStatus.set(status);
      },
      error: () => {
        if (!cached) {
          this.backupStatus.set(null);
        }
      }
    });
  }

  syncNow(): void {
    if (this.syncing()) return;
    this.syncing.set(true);
    this.systemApi.triggerBackupSync().subscribe({
      next: (status) => {
        this.tabCache.set('system:backup-status', status);
        this.backupStatus.set(status);
        this.syncing.set(false);
      },
      error: () => this.syncing.set(false)
    });
  }
}
