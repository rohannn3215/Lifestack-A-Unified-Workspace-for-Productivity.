import { Injectable, inject } from '@angular/core';
import { AuthStateService } from '../auth/auth-state.service';

/**
 * In-memory per-user cache for workspace tab views so revisiting a tab
 * renders immediately without showing a full-page loading state while fresh
 * data revalidates silently in the background.
 */
@Injectable({
  providedIn: 'root'
})
export class TabCacheStore {
  private readonly authState = inject(AuthStateService);
  private ownerId: string | null = null;
  private readonly store = new Map<string, unknown>();

  get<T>(key: string): T | null {
    this.syncOwner();
    return (this.store.get(key) as T | undefined) ?? null;
  }

  set<T>(key: string, value: T): void {
    this.syncOwner();
    this.store.set(key, value);
  }

  deletePrefix(prefix: string): void {
    for (const key of Array.from(this.store.keys())) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  private syncOwner(): void {
    const uid = this.authState.currentUser()?.id ?? null;
    if (uid !== this.ownerId) {
      this.store.clear();
      this.ownerId = uid;
    }
  }
}
