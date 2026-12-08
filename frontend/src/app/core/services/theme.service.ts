import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly isDark = computed<boolean>(() => true);

  constructor() {
    this.document.documentElement.classList.add('dark');
  }
}
