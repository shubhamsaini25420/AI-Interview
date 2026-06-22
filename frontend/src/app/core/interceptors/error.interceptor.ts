import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError(error => {
      if (error.status !== 401 || authService.isAuthEndpoint(req.url)) {
        return throwError(() => error);
      }

      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken && !req.url.includes('/auth/refresh')) {
        return authService.refreshAccessToken().pipe(
          switchMap(newToken => {
            const cloned = req.clone({
              headers: req.headers.set('Authorization', `Bearer ${newToken}`)
            });
            return next(cloned);
          }),
          catchError(refreshError => {
            authService.logout();
            router.navigate(['/auth/login'], {
              queryParams: { returnUrl: router.url }
            });
            return throwError(() => refreshError);
          })
        );
      }

      authService.logout();
      router.navigate(['/auth/login'], {
        queryParams: { returnUrl: router.url }
      });
      return throwError(() => error);
    })
  );
};
