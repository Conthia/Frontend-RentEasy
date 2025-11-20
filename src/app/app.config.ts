import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';

// Importar interceptores
import { urlInterceptor } from './interceptors/url.interceptor';
import { tokenInterceptor } from './interceptors/token.interceptor';
import { errorInterceptor } from './interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        urlInterceptor,      // 1. Primero modifica la URL
        tokenInterceptor,    // 2. Luego agrega el token
        errorInterceptor     // 3. Finalmente maneja errores
      ])
    )
  ]
};