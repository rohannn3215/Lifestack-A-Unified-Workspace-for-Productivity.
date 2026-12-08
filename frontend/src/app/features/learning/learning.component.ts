import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-learning',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Learning Tracker"
      phaseLabel="Phase 5 · Scheduled"
      description="Track technologies by category and skill level alongside individual learning topics, with automatic progress bars across each technology."
      [endpoints]="[
        'POST /api/v1/technologies',
        'GET /api/v1/technologies',
        'POST /api/v1/technologies/{id}/topics',
        'PATCH /api/v1/topics/{id}'
      ]"
    />
  `
})
export class LearningComponent {}
