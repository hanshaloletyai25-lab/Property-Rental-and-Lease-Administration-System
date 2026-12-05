import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { LoadingService } from './loading.service';
import { NotificationService } from './notification.service';

/** Shows the loading bar for every request and turns backend JSON errors into readable toasts. */
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  const notify = inject(NotificationService);
  loading.start();
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'Cannot reach the server. Is the Spring Boot backend running on port 8080?';
      if (err.status !== 0 && err.error) {
        message = err.error.message ?? `Request failed (${err.status})`;
        const fields = err.error.fieldErrors as Record<string, string> | undefined;
        if (fields) message += ': ' + Object.values(fields).join('; ');
      }
      notify.error(message);
      return throwError(() => err);
    }),
    finalize(() => loading.stop())
  );
};
