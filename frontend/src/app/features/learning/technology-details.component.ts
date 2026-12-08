import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-technology-details',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Technology Details"
      phaseLabel="Phase 5 · Scheduled"
      description="Add, complete, and filter topics under a specific technology while tracking completed vs. remaining items."
      [endpoints]="[
        'PUT /api/v1/technologies/{id}',
        'POST /api/v1/technologies/{id}/topics',
        'PATCH /api/v1/topics/{id}',
        'DELETE /api/v1/topics/{id}'
      ]"
    />
  `
})
export class TechnologyDetailsComponent {}
