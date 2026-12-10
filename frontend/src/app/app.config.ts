import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withViewTransitions({
        onViewTransitionCreated: ({ transition, from, to }) => {
          // Keep full-screen crossfade for landing/login <-> workspace transitions,
          // and avoid freezing/re-snapshotting the shell when switching workspace tabs.
          if (
            from.firstChild?.component === AppShellComponent &&
            to.firstChild?.component === AppShellComponent
          ) {
            transition.skipTransition();
          }
        }
      })
    ),
    provideHttpClient(withInterceptors([credentialsInterceptor]))
  ]
};
