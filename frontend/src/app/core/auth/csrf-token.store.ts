import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CsrfTokenStore {
  readonly token = signal<string | null>(null);
  readonly headerName = signal<string>('X-CSRF-TOKEN');
}
