import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/landing/landing.component').then((m) => m.LandingComponent),
    data: { title: 'LifeStack' }
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
    data: { title: 'Sign In' }
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { title: 'Dashboard' }
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/tasks.component').then((m) => m.TasksComponent),
        data: { title: 'Daily Tasks' }
      },
      {
        path: 'job-applications',
        loadComponent: () =>
          import('./features/job-applications/job-applications.component').then(
            (m) => m.JobApplicationsComponent
          ),
        data: { title: 'Job Applications' }
      },
      {
        path: 'goals',
        loadComponent: () =>
          import('./features/goals/goals.component').then((m) => m.GoalsComponent),
        data: { title: 'Goals' }
      },
      {
        path: 'goals/:id',
        loadComponent: () =>
          import('./features/goals/goal-details.component').then((m) => m.GoalDetailsComponent),
        data: { title: 'Goal Details' }
      },
      {
        path: 'learning',
        loadComponent: () =>
          import('./features/learning/learning.component').then((m) => m.LearningComponent),
        data: { title: 'Learning Tracker' }
      },
      {
        path: 'learning/:id',
        loadComponent: () =>
          import('./features/learning/technology-details.component').then(
            (m) => m.TechnologyDetailsComponent
          ),
        data: { title: 'Technology Details' }
      },
      {
        path: 'code-library',
        loadComponent: () =>
          import('./features/code-library/code-library.component').then(
            (m) => m.CodeLibraryComponent
          ),
        data: { title: 'Code Library' }
      },
      {
        path: 'code-library/:id',
        loadComponent: () =>
          import('./features/code-library/code-viewer.component').then(
            (m) => m.CodeViewerComponent
          ),
        data: { title: 'Code File Viewer' }
      },
      {
        path: 'reports/weekly',
        loadComponent: () =>
          import('./features/reports/weekly-report.component').then(
            (m) => m.WeeklyReportComponent
          ),
        data: { title: 'Weekly Report' }
      },
      {
        path: 'badges',
        loadComponent: () =>
          import('./features/badges/earned-badges.component').then(
            (m) => m.EarnedBadgesComponent
          ),
        data: { title: 'Earned Badges' }
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Settings' }
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
