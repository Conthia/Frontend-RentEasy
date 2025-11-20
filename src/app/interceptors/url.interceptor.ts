import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const urlInterceptor: HttpInterceptorFn = (req, next) => {
  // Solo modificar URLs relativas (que no empiezan con http)
  if (!req.url.startsWith('http')) {
    // Si la URL ya incluye la base completa, no modificar
    if (req.url.includes('localhost:8080')) {
      return next(req);
    }
    
    // Asegurar que la URL empiece con /
    let urlToUse = req.url;
    if (!urlToUse.startsWith('/')) {
      urlToUse = '/' + urlToUse;
    }
    
    // Construir la URL completa
    // Extraer la base del environment.apiUrl (quitar /api si existe)
    const envUrl = environment.apiUrl || 'http://localhost:8080/api';
    const baseUrl = envUrl.replace('/api', '');
    const fullUrl = `${baseUrl}${urlToUse}`;
    
    const modifiedReq = req.clone({
      url: fullUrl
    });
    
    return next(modifiedReq);
  }
  
  return next(req);
};

