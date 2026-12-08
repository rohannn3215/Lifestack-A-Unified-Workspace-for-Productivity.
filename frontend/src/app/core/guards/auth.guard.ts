import { CanActivateFn } from '@angular/router';

/**
 * Phase 1 foundation guard. Enforces authenticated session checks starting in Phase 2.
 */
export const authGuard: CanActivateFn = () => true;
