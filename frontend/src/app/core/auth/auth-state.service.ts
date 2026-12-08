import { Injectable, signal } from '@angular/core';
import { AuthUser } from '../models/lifestack.models';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  readonly currentUser = signal<AuthUser | null>(null);
  readonly sessionChecked = signal<boolean>(false);
}
