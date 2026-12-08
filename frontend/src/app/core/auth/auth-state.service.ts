import { Injectable, signal } from '@angular/core';

export interface AuthUser {
  id: string;
  email: string;
}

/**
 * Holds client-side session state; wired to /api/v1/auth/* endpoints in Phase 2.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  readonly currentUser = signal<AuthUser | null>(null);
}
