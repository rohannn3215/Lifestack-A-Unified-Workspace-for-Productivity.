import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-code-library',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Code Library"
      phaseLabel="Phase 6 · Scheduled"
      description="Organize nested folders and code files up to 500 KB in PostgreSQL with language metadata, optional GitHub URLs, search, and recent files."
      [endpoints]="[
        'GET /api/v1/code/files',
        'POST /api/v1/code/folders',
        'POST /api/v1/code/files',
        'PUT /api/v1/code/files/{id}',
        'DELETE /api/v1/code/files/{id}'
      ]"
    />
  `
})
export class CodeLibraryComponent {}
