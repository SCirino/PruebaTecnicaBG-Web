import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('[HTTP Error]', {
        url: req.url,
        status: error.status,
        body: error.error
      });

      const serverDetail = error.error?.detail || error.error?.title || error.error?.message;

      switch (error.status) {
        case 0:
          toast.error('No se pudo conectar con el servidor. Verifique que la API esté en ejecución.', 'Sin conexión');
          break;
        case 400:
          toast.error(serverDetail || 'Datos inválidos en la solicitud.', 'Validación');
          break;
        case 401:
          toast.error(serverDetail || 'Su sesión ha expirado o las credenciales son incorrectas.', 'No autorizado');
          if (!req.url.includes('/auth/login')) {
            authService.logout();
          }
          break;
        case 403:
          toast.error('No tiene permisos para realizar esta acción.', 'Acceso denegado');
          break;
        case 404:
          toast.error(serverDetail || 'El recurso solicitado no fue encontrado.', 'No encontrado');
          break;
        case 409:
          toast.warning(serverDetail || 'Conflicto con un registro existente.', 'Registro duplicado');
          break;
        default:
          toast.error(serverDetail || 'Ocurrió un error inesperado en el servidor.', 'Error del servidor');
          break;
      }

      return throwError(() => error);
    })
  );
};
