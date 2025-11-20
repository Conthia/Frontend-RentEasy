import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Property, CreatePropertyRequest, UpdatePropertyRequest } from '../models/property.model';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  // Usar URL relativa - el interceptor agregará la base automáticamente
  private apiUrl = '/api/propiedades';

  constructor(private http: HttpClient) {}

  getProperties(page?: number, size?: number): Observable<Property[]> {
    let params = new HttpParams();
    if (page !== undefined) params = params.set('page', page.toString());
    if (size !== undefined) params = params.set('size', size.toString());
    
    return this.http.get<Property[]>(this.apiUrl, { params });
  }

  getPropertyById(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/${id}`);
  }

  createProperty(property: CreatePropertyRequest): Observable<Property> {
    return this.http.post<Property>(this.apiUrl, property);
  }

  updateProperty(id: number, property: UpdatePropertyRequest): Observable<Property> {
    return this.http.put<Property>(`${this.apiUrl}/${id}`, property);
  }

  deleteProperty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  searchByCity(city: string): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/buscar/ciudad?ciudad=${city}`);
  }

  getPropertiesByOwner(ownerId: number): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/buscar/propietario/${ownerId}`);
  }

  getAvailableProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/all`);
  }

  getAllProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/all`);
  }

  // Contar propiedades por propietario
  contarPropiedadesPorPropietario(propietarioId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/estadisticas/propietario/${propietarioId}`);
  }
}
