import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-weekly-report',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Weekly Progress Report"
      phaseLabel="Phase 7 · Scheduled"
      description="Week-by-week productivity analytics calculated dynamically from tasks, goal milestones, and learning topics with interactive charts."
      [endpoints]="['GET /api/v1/reports/weekly', 'GET /api/v1/dashboard/weekly']"
    />
  `
})
export class WeeklyReportComponent {}
