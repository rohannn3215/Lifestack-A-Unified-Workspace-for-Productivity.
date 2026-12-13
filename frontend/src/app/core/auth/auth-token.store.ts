import { Injectable } from '@angular/core';

const TOKEN_KEY = 'lifestack_auth_token';
const EXPIRES_AT_KEY = 'lifestack_token_expires_at';

/**
 * Persists the signed session token in localStorage so reloads, browser Back
 * navigation, and tab reopens keep users signed in across cross-origin domains.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthTokenStore {
  saveToken(token: string | null | undefined, expiresAt?: string | number | null): void {
    if (typeof window === 'undefined' || !token) return;

    let expiresMs = Date.now() + 30 * 60_000;
    if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
      expiresMs = expiresAt;
    } else if (typeof expiresAt === 'string' && expiresAt.trim()) {
      const parsed = /^\d+$/.test(expiresAt.trim())
        ? Number(expiresAt.trim())
        : Date.parse(expiresAt);
      if (Number.isFinite(parsed)) {
        expiresMs = parsed;
      }
    }

    try {
      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem(EXPIRES_AT_KEY, String(expiresMs));
    } catch {
      // Ignore storage quota errors in strict privacy modes
    }
  }

  getValidToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      const rawExp = window.localStorage.getItem(EXPIRES_AT_KEY);
      if (!token) return null;

      const expMs = rawExp ? Number(rawExp) : 0;
      if (!Number.isFinite(expMs) || expMs <= Date.now() + 5000) {
        this.clear();
        return null;
      }
      return token;
    } catch {
      return null;
    }
  }

  captureFromUrlHash(): boolean {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash;
    if (!hash || !hash.includes('token=')) return false;

    const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
    const token = params.get('token');
    const exp = params.get('exp');
    if (!token) return false;

    this.saveToken(token, exp);
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', cleanUrl);
    return true;
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(EXPIRES_AT_KEY);
    } catch {
      // Ignore
    }
  }
}
