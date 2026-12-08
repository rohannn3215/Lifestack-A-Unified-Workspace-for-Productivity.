import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Goals & Milestones"
      phaseLabel="Phase 4 · Scheduled"
      description="Create long-term goals with target dates and weighted milestones. Completion percentage is dynamically derived from completed milestone weights divided by total milestone weights."
      [endpoints]="[
        'POST /api/v1/goals',
        'GET /api/v1/goals',
        'GET /api/v1/goals/{id}',
        'POST /api/v1/goals/{id}/milestones',
        'PATCH /api/v1/milestones/{id}'
      ]"
    />
  `
})
export class GoalsComponent {}
