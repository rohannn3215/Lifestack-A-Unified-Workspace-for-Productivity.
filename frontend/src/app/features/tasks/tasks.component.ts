import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Daily Tasks"
      phaseLabel="Phase 3 · Scheduled"
      description="Manage date-wise tasks with Markdown descriptions, LOW/MEDIUM/HIGH priorities, status transitions (PENDING, COMPLETED, CANCELLED), daily progress tracking, and manual rescheduling."
      [endpoints]="[
        'POST /api/v1/tasks',
        'GET /api/v1/tasks',
        'GET /api/v1/tasks/today',
        'PATCH /api/v1/tasks/{id}/status',
        'PATCH /api/v1/tasks/{id}/reschedule'
      ]"
    />
  `
})
export class TasksComponent {}
