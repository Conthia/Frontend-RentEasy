import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Reservation, CreateReservationRequest, UpdateReservationRequest } from '../models/reservation.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  // Usar URL relativa - el interceptor agregará la base automáticamente
  private apiUrl = '/api/reservas';

  constructor(private http: HttpClient) {}

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}`);
  }

  createReservation(reservation: CreateReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation);
  }

  updateReservation(id: number, reservation: UpdateReservationRequest): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${id}`, reservation);
  }

  deleteReservation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getReservationsByUser(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/usuario/${userId}`);
  }

  getReservationsByProperty(propertyId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/propiedad/${propertyId}`);
  }

  confirmReservation(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${id}/confirmar`, {});
  }

  cancelReservation(id: number, motivo?: string): Observable<Reservation> {
    if (motivo) {
      return this.http.put<Reservation>(`${this.apiUrl}/${id}/cancelar?motivo=${motivo}`, {});
    }
    return this.http.put<Reservation>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  // Método para descargar el contrato en PDF
  descargarContratoPdf(reservaId: number): Observable<Blob> {
    const headers = new HttpHeaders({
      'Accept': 'application/pdf'
    });

    return this.http.get(`${this.apiUrl}/${reservaId}/contrato`, {
      headers: headers,
      responseType: 'blob' // Importante: especificar que es un blob
    });
  }

  // Métodos para historial de reservas
  getHistorial(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/historial`);
  }

  getHistorialPaginado(page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams();
    params = params.set('page', page.toString());
    params = params.set('size', size.toString());
    
    return this.http.get<any>(`${this.apiUrl}/historial/paginado`, { params });
  }

  getHistorialPorUsuario(usuarioId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/historial/usuario/${usuarioId}`);
  }

  getHistorialPorUsuarioPaginado(usuarioId: number, page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams();
    params = params.set('page', page.toString());
    params = params.set('size', size.toString());
    
    return this.http.get<any>(`${this.apiUrl}/historial/usuario/${usuarioId}/paginado`, { params });
  }

  contarHistorial(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/estadisticas/historial`);
  }

  contarHistorialPorUsuario(usuarioId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/estadisticas/historial/usuario/${usuarioId}`);
  }
}
