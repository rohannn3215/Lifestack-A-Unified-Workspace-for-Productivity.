import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-goal-details',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Goal Details"
      phaseLabel="Phase 4 · Scheduled"
      description="Inspect and manage individual milestones, weights, completion toggles, and target date progress for a single goal."
      [endpoints]="[
        'GET /api/v1/goals/{id}',
        'PUT /api/v1/goals/{id}',
        'POST /api/v1/goals/{id}/milestones',
        'DELETE /api/v1/milestones/{id}'
      ]"
    />
  `
})
export class GoalDetailsComponent {}
