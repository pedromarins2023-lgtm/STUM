import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, catchError, throwError } from 'rxjs';
import { AuthSessionService } from '../services/auth-session.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const authSessionService = inject(AuthSessionService);
  const accessToken = authSessionService.session()?.accessToken;

  const novaReq = accessToken
    ? req.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
    : req;

  // SEGUE COM A NOVA REQUEST + LOG RESPONSE
  return next(novaReq).pipe(
    tap({
      // avoid noisy logging in interceptor during normal operation
      next: () => {},
      error: () => {},
    }),
    catchError((error) => {
      console.error('ERRO GLOBAL:', error);
      if (error.status === 401) {
        console.warn('Não autorizado!');
      }
      if (error.status === 500) {
        console.warn('Erro interno do servidor!');
      }
      return throwError(() => error);
    }),
  );
};
