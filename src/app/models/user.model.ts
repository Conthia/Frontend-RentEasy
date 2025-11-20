export interface User {
  id: number;
  nombre: string;
  apellido?: string;
  email: string;
  username: string;
  rol: 'ADMIN' | 'PROPIETARIO' | 'INQUILINO';
  activo?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido?: string;  // Opcional - puede ser null
  email: string;
  telefono?: string | null;  // Opcional - puede ser null
  password: string;
  rol?: 'ADMIN' | 'PROPIETARIO' | 'INQUILINO';  // Opcional - el backend puede asignarlo
  // NO incluir username - el backend lo genera automáticamente
}

export interface JwtAuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  roles: string[];
}

// Respuesta del backend para registro
export interface MessageResponse {
  message: string;
}
