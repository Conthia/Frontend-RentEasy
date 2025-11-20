import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contacto {
  id?: number;
  nombreCompleto: string;
  email: string;
  telefono?: string;
  asunto: string;
  mensaje: string;
  fechaCreacion?: string;
  leido?: boolean;
  respondido?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ContactoService {
  // Usar URL relativa - el interceptor agregará la base automáticamente
  private apiUrl = '/api/contactos';

  constructor(private http: HttpClient) { }

  // Enviar mensaje (público - sin autenticación)
  enviarMensaje(contacto: Contacto): Observable<any> {
    return this.http.post(this.apiUrl, contacto);
  }

  // Obtener todos los mensajes (requiere autenticación)
  // El interceptor tokenInterceptor agrega automáticamente el token
  obtenerTodos(): Observable<Contacto[]> {
    return this.http.get<Contacto[]>(this.apiUrl);
  }

  // Obtener mensajes paginados
  obtenerPaginado(page: number, size: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/paginado?page=${page}&size=${size}`);
  }

  // Obtener mensaje por ID
  obtenerPorId(id: number): Observable<Contacto> {
    return this.http.get<Contacto>(`${this.apiUrl}/${id}`);
  }

  // Marcar como leído
  marcarComoLeido(id: number): Observable<Contacto> {
    return this.http.put<Contacto>(`${this.apiUrl}/${id}/leido`, {});
  }

  // Marcar como respondido
  marcarComoRespondido(id: number): Observable<Contacto> {
    return this.http.put<Contacto>(`${this.apiUrl}/${id}/respondido`, {});
  }

  // Obtener mensajes no leídos
  obtenerNoLeidos(): Observable<Contacto[]> {
    return this.http.get<Contacto[]>(`${this.apiUrl}/no-leidos`);
  }

  // Obtener mensajes no respondidos
  obtenerNoRespondidos(): Observable<Contacto[]> {
    return this.http.get<Contacto[]>(`${this.apiUrl}/no-respondidos`);
  }

  // Contar mensajes no leídos
  contarNoLeidos(): Observable<{ total: number }> {
    return this.http.get<{ total: number }>(`${this.apiUrl}/estadisticas/no-leidos`);
  }

  // Contar mensajes no respondidos
  contarNoRespondidos(): Observable<{ total: number }> {
    return this.http.get<{ total: number }>(`${this.apiUrl}/estadisticas/no-respondidos`);
  }

  // Eliminar mensaje
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

