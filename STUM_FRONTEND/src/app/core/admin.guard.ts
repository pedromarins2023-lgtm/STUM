import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthSessionService } from './services/auth-session.service';

export const adminGuard: CanActivateFn = () => {

  const authSession = inject(AuthSessionService);
  const router = inject(Router);

  // Não está logado
  if (!authSession.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  // Está logado, mas não é administrador
  if (!authSession.isAdmin()) {
    return router.createUrlTree(['/produtos']);
  }

  // É administrador
  return true;
};