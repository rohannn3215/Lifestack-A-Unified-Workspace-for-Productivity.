import { Component, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="w-full">
      <div class="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
        <div
          class="h-full rounded-full bg-accent transition-all duration-300"
          [style.width.%]="clampedValue()"
        ></div>
      </div>
    </div>
  `
})
export class ProgressBarComponent {
  readonly value = input<number>(0);

  clampedValue(): number {
    const val = this.value();
    if (Number.isNaN(val)) return 0;
    return Math.max(0, Math.min(100, val));
  }
}
