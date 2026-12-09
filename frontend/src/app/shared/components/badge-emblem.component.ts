import { Component, input } from '@angular/core';
import { BadgeType } from '../../core/models/lifestack.models';

@Component({
  selector: 'app-badge-emblem',
  standalone: true,
  template: `
    <div
      class="relative inline-flex items-center justify-center select-none"
      [class]="sizeClass()"
      [class.opacity-45]="!earned()"
      [class.grayscale]="!earned()"
      [class.ls-badge-float]="animated() && earned()"
    >
      @if (earned() && animated()) {
        <div
          class="pointer-events-none absolute inset-0 rounded-full blur-md"
          [style.background]="
            type() === 'WEEKLY_GOLD'
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.36), transparent 72%)'
              : 'radial-gradient(circle, rgba(186, 230, 253, 0.38), transparent 72%)'
          "
        ></div>
      }

      <svg viewBox="0 0 64 64" fill="none" class="relative h-full w-full drop-shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id="lsGoldRim" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde68a" />
            <stop offset="48%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
          <linearGradient id="lsGoldCore" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fef3c7" />
            <stop offset="45%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#d97706" />
          </linearGradient>
          <linearGradient id="lsPlatRim" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="50%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#475569" />
          </linearGradient>
          <linearGradient id="lsPlatCore" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="45%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
        </defs>

        <!-- Bottom Ribbons -->
        <path
          d="M22 44L17 59L25.5 54.5L30 59L30 46Z"
          [attr.fill]="type() === 'WEEKLY_GOLD' ? '#b45309' : '#475569'"
        />
        <path
          d="M42 44L47 59L38.5 54.5L34 59L34 46Z"
          [attr.fill]="type() === 'WEEKLY_GOLD' ? '#d97706' : '#64748b'"
        />

        <!-- Outer Medallion Scallop / Ring -->
        <circle
          cx="32"
          cy="28"
          r="21"
          [attr.fill]="type() === 'WEEKLY_GOLD' ? 'url(#lsGoldRim)' : 'url(#lsPlatRim)'"
        />
        <circle
          cx="32"
          cy="28"
          r="17"
          [attr.fill]="type() === 'WEEKLY_GOLD' ? 'url(#lsGoldCore)' : 'url(#lsPlatCore)'"
          stroke="#ffffff"
          stroke-opacity="0.45"
          stroke-width="1.2"
        />

        <!-- Center Star / Crown Emblem -->
        <path
          d="M32 16.5L35.3 23.4L42.9 24.4L37.4 29.7L38.7 37.3L32 33.7L25.3 37.3L26.6 29.7L21.1 24.4L28.7 23.4L32 16.5Z"
          [attr.fill]="type() === 'WEEKLY_GOLD' ? '#78350f' : '#0f172a'"
          fill-opacity="0.82"
        />
      </svg>
    </div>
  `
})
export class BadgeEmblemComponent {
  readonly type = input<BadgeType>('WEEKLY_GOLD');
  readonly earned = input<boolean>(true);
  readonly animated = input<boolean>(false);
  readonly size = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');

  sizeClass(): string {
    switch (this.size()) {
      case 'xs':
        return 'h-4 w-4';
      case 'sm':
        return 'h-7 w-7';
      case 'lg':
        return 'h-16 w-16';
      case 'xl':
        return 'h-24 w-24';
      default:
        return 'h-11 w-11';
    }
  }
}
