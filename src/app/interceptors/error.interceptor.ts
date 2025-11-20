import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = '';

      if (error.error instanceof ErrorEvent) {
        // Error del cliente
        errorMessage = `Error: ${error.error.message}`;
      } else {
        // Error del servidor
        switch (error.status) {
          case 401:
            errorMessage = 'No autorizado. Por favor inicia sesión.';
            // Limpiar token y redirigir al login
            localStorage.removeItem('token');
            localStorage.removeItem('currentUser');
            router.navigate(['/login']);
            break;

          case 403:
            errorMessage = 'Acceso prohibido. No tienes permisos para esta acción.';
            break;

          case 404:
            errorMessage = 'Recurso no encontrado.';
            break;

          case 500:
            errorMessage = 'Error interno del servidor. Por favor intenta más tarde.';
            break;

          default:
            errorMessage = `Error ${error.status}: ${error.message}`;
        }
      }

      console.error('Error capturado por interceptor:', errorMessage);

      // No mostrar alert por defecto, los componentes manejan los errores
      // Si necesitas mostrar alert, descomenta la siguiente línea:
      // alert(errorMessage);

      return throwError(() => error);
    })
  );
};




