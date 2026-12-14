import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { PortalLoaderComponent } from './shared/components/portal-loader.component';
import { ServerWakeupComponent } from './shared/components/server-wakeup.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, PortalLoaderComponent, ServerWakeupComponent],
  template: `
    <app-server-wakeup />
    <app-portal-loader />
    <router-outlet />
  `
})
export class AppComponent {
  // Inject ThemeService at root so theme initialization runs immediately on boot
  private readonly _theme = inject(ThemeService);
}
