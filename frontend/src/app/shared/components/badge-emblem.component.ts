import { Component, computed, input } from '@angular/core';
import { BadgeType } from '../../core/models/lifestack.models';

@Component({
  selector: 'app-badge-emblem',
  standalone: true,
  template: `
    <div
      class="relative inline-flex shrink-0 items-center justify-center select-none"
      [class]="sizeClass()"
      [class.opacity-40]="!earned()"
      [class.grayscale]="!earned()"
    >
      @if (earned() && animated()) {
        <div
          class="pointer-events-none absolute -inset-2 rounded-full blur-md"
          [style.background]="
            isGold()
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.34), transparent 70%)'
              : 'radial-gradient(circle, rgba(148, 163, 184, 0.36), transparent 70%)'
          "
        ></div>
      }

      @if (celebrate() && earned()) {
        <!-- Rotating Conic Sunburst Rays -->
        <div
          class="ls-sunburst-spin pointer-events-none absolute -inset-7 rounded-full opacity-75 blur-[1px]"
          [style.background]="
            isGold()
              ? 'conic-gradient(from 0deg, transparent 0deg 20deg, rgba(251, 191, 36, 0.34) 30deg 40deg, transparent 50deg 80deg, rgba(245, 158, 11, 0.28) 90deg 102deg, transparent 114deg 148deg, rgba(253, 224, 71, 0.34) 158deg 170deg, transparent 182deg 218deg, rgba(245, 158, 11, 0.28) 228deg 240deg, transparent 252deg 288deg, rgba(251, 191, 36, 0.34) 298deg 312deg, transparent 324deg 360deg)'
              : 'conic-gradient(from 0deg, transparent 0deg 20deg, rgba(226, 232, 240, 0.38) 30deg 40deg, transparent 50deg 80deg, rgba(148, 163, 184, 0.30) 90deg 102deg, transparent 114deg 148deg, rgba(186, 230, 253, 0.36) 158deg 170deg, transparent 182deg 218deg, rgba(148, 163, 184, 0.30) 228deg 240deg, transparent 252deg 288deg, rgba(226, 232, 240, 0.38) 298deg 312deg, transparent 324deg 360deg)'
          "
          style="-webkit-mask-image: radial-gradient(circle, black 25%, transparent 72%); mask-image: radial-gradient(circle, black 25%, transparent 72%);"
        ></div>

        <!-- Dual Expanding Shockwave Rings -->
        <div
          class="ls-shockwave-ring pointer-events-none absolute -inset-3 rounded-full border"
          [style.border-color]="isGold() ? 'rgba(251, 191, 36, 0.55)' : 'rgba(203, 213, 225, 0.55)'"
        ></div>
        <div
          class="ls-shockwave-ring pointer-events-none absolute -inset-3 rounded-full border"
          style="animation-delay: 0.72s;"
          [style.border-color]="isGold() ? 'rgba(245, 158, 11, 0.42)' : 'rgba(148, 163, 184, 0.42)'"
        ></div>
      }

      <img
        [src]="badgeSrc()"
        [alt]="badgeAlt()"
        draggable="false"
        class="relative h-full w-full object-contain select-none"
        [class.ls-badge-hero-enter]="celebrate() && earned()"
        [class.ls-badge-float]="!celebrate() && animated() && earned()"
        [style.filter]="imgDropShadow()"
      />
    </div>
  `
})
export class BadgeEmblemComponent {
  readonly type = input<BadgeType>('WEEKLY_GOLD');
  readonly earned = input<boolean>(true);
  readonly animated = input<boolean>(false);
  readonly celebrate = input<boolean>(false);
  readonly size = input<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero'>('md');

  readonly isGold = computed(() => this.type() === 'WEEKLY_GOLD');
  readonly badgeSrc = computed(() =>
    this.isGold() ? '/images/Golden%20Badge.png' : '/images/Platinum%20Badge.png'
  );
  readonly badgeAlt = computed(() =>
    this.isGold() ? 'LifeStack Weekly Golden Badge' : 'LifeStack Monthly Platinum Badge'
  );
  readonly imgDropShadow = computed(() => {
    if (!this.earned()) return 'none';
    return this.isGold()
      ? 'drop-shadow(0 8px 18px rgba(245, 158, 11, 0.34))'
      : 'drop-shadow(0 8px 18px rgba(148, 163, 184, 0.34))';
  });

  sizeClass(): string {
    switch (this.size()) {
      case 'xs':
        return 'h-5 w-5';
      case 'sm':
        return 'h-8 w-8';
      case 'lg':
        return 'h-20 w-20';
      case 'xl':
        return 'h-24 w-24';
      case 'hero':
        return 'h-32 w-32 sm:h-36 sm:w-36';
      default:
        return 'h-14 w-14';
    }
  }
}
