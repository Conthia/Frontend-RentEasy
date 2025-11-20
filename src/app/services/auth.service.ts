import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

import {
  User,
  LoginRequest,
  RegisterRequest,
  JwtAuthResponse,
  MessageResponse
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Usar URL relativa - el interceptor agregará la base automáticamente
  private apiUrl = '/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // ============================
  // LOGIN
  // ============================
  login(email: string, password: string): Observable<JwtAuthResponse> {
    const loginRequest: LoginRequest = { email, password };

    return this.http.post<JwtAuthResponse>(`${this.apiUrl}/login`, loginRequest).pipe(
      tap(response => {

        // Guardar token
        localStorage.setItem('token', response.token);

        // Guardar respuesta cruda
        localStorage.setItem('currentUser', JSON.stringify(response));

        // Convertir a User
        const user: User = {
          id: response.id,
          nombre: response.nombre,
          apellido: response.apellido,
          email: response.email,
          username: response.username,
          rol: this.extractRole(response.roles),
          activo: true
        };

        this.currentUserSubject.next(user);
      }),
      catchError(error => {
        console.error('Login error:', error);
        throw error;
      })
    );
  }

  // ============================
  // CONVERTIR ROLES (BACKEND)
  // ============================
  private extractRole(roles: string[]): 'ADMIN' | 'PROPIETARIO' | 'INQUILINO' {
    if (roles.includes('ROLE_ADMIN')) return 'ADMIN';
    if (roles.includes('ROLE_PROPIETARIO')) return 'PROPIETARIO';
    if (roles.includes('ROLE_INQUILINO')) return 'INQUILINO';
    return 'INQUILINO';
  }

  // ============================
  // REGISTER
  // ============================
  register(userData: RegisterRequest | any): Observable<MessageResponse> {
    // Log para depuración
    console.log('AuthService - Enviando registro al backend:', userData);
    console.log('AuthService - URL:', `${this.apiUrl}/register`);
    
    return this.http.post<MessageResponse>(`${this.apiUrl}/register`, userData, {
      responseType: 'json' as 'json'
    }).pipe(
      tap(response => {
        console.log('AuthService - Registro exitoso:', response.message);
        // No guardamos el usuario aquí porque el registro solo retorna un mensaje
        // El usuario debe hacer login después del registro
      }),
      catchError(error => {
        // Si el status es 200 pero hay error de parsing JSON, significa que el backend
        // retornó un String plano en lugar de JSON
        if (error.status === 200 && error.error) {
          // Verificar si hay un error de parsing JSON
          const hasJsonError = error.error.error && 
            (error.error.error.message?.includes('JSON') || 
             error.error.error.message?.includes('Unexpected token'));
          
          if (hasJsonError && error.error.text) {
            const messageText = error.error.text;
            console.log('AuthService - Backend retornó String, convirtiendo a JSON:', messageText);
            
            // Retornar un Observable con la respuesta correcta
            const response: MessageResponse = { message: messageText };
            return of(response);
          }
        }
        
        console.error('AuthService - Error en registro:', error);
        console.error('AuthService - Status:', error.status);
        console.error('AuthService - Status Text:', error.statusText);
        console.error('AuthService - Error Body:', error.error);
        throw error;
      })
    );
  }

  // ============================
  // LOGOUT
  // ============================
  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    sessionStorage.clear();

    this.currentUserSubject.next(null);
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null && this.getCurrentUser() !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  hasRole(role: 'ADMIN' | 'PROPIETARIO' | 'INQUILINO'): boolean {
    const user = this.getCurrentUser();
    return user?.rol === role;
  }

  private setUser(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  // ============================
  // CONVERTIR DE LOCALSTORAGE → USER
  // ============================
  private getStoredUser(): User | null {
    const stored = localStorage.getItem('currentUser');
    if (!stored) return null;

    try {
      const jwt: JwtAuthResponse = JSON.parse(stored);

      // Si es JwtAuthResponse => convertirlo a User
      if (jwt.token && jwt.roles) {
        return {
          id: jwt.id,
          nombre: jwt.nombre,
          apellido: jwt.apellido,
          email: jwt.email,
          username: jwt.username,
          rol: this.extractRole(jwt.roles),
          activo: true
        };
      }

      // Si no coincide, no devolver nada
      return null;

    } catch (error) {
      console.error('Error parsing stored user:', error);
      return null;
    }
  }
}
