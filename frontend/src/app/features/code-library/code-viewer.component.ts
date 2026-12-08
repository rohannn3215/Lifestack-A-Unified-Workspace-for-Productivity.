import { Component } from '@angular/core';
import { ModuleFoundationComponent } from '../../shared/components/module-foundation.component';

@Component({
  selector: 'app-code-viewer',
  standalone: true,
  imports: [ModuleFoundationComponent],
  template: `
    <app-module-foundation
      title="Code File Viewer"
      phaseLabel="Phase 6 · Scheduled"
      description="Read-only Monaco Editor viewer with syntax highlighting, line numbers, dark/light theme sync, copy-to-clipboard, and file download."
      [endpoints]="['GET /api/v1/code/files/{id}', 'PUT /api/v1/code/files/{id}']"
    />
  `
})
export class CodeViewerComponent {}
