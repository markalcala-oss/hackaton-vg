import { HttpErrorResponse, HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, concatWith, from, ignoreElements, of, tap, throwError } from 'rxjs';
import { ApiErrorResponse } from '../models/api-error.model';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(private readonly notifications: NotificationService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          if (error.error instanceof Blob) {
            return from(error.error.text()).pipe(
              catchError(() => of('')),
              tap((body) => this.notifyError(error, this.parseError(body))),
              ignoreElements(),
              concatWith(throwError(() => error)),
            );
          }
          this.notifyError(error, error.error as Partial<ApiErrorResponse> | null);
        }
        return throwError(() => error);
      }),
    );
  }

  private parseError(body: string): Partial<ApiErrorResponse> | null {
    if (!body) return null;
    try {
      return JSON.parse(body) as Partial<ApiErrorResponse>;
    } catch {
      return null;
    }
  }

  private notifyError(error: HttpErrorResponse, response: Partial<ApiErrorResponse> | null): void {
    this.notifications.error(
      response?.message || error.message || 'Ocurrió un error al comunicarse con el servidor.',
      Array.isArray(response?.details) ? response.details : [],
    );
  }
}
