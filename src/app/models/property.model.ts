export interface Property {
  id: number;
  titulo: string;
  descripcion: string;
  ciudad: string;
  direccion: string;
  precioMensual: number;
  numHabitaciones: number;
  numBanos: number;
  disponible: boolean;
  propietarioNombre: string;
  propietarioEmail?: string;
  propietarioTelefono?: string;
  propietarioId?: number;
  imagenUrls?: string[];
  servicios?: string[];
  metrosCuadrados?: number;
  tipoPropiedad?: string;
  mascotasPermitidas?: boolean;
  fumadoresPermitidos?: boolean;
  garajeIncluido?: boolean;
  ascensor?: boolean;
  balconTerraza?: boolean;
  puntuacionPromedio?: number;
  totalResenas?: number;
}

export interface CreatePropertyRequest {
  titulo: string;
  descripcion: string;
  ciudad: string;
  direccion: string;
  precioMensual: number;
  numHabitaciones: number;
  numBanos: number;
  disponible?: boolean;
  propietarioId: number;
  imagenUrls?: string[];
  metrosCuadrados?: number;
  tipoPropiedad?: string;
  mascotasPermitidas?: boolean;
  fumadoresPermitidos?: boolean;
  garajeIncluido?: boolean;
  ascensor?: boolean;
  balconTerraza?: boolean;
}

export interface UpdatePropertyRequest extends Partial<CreatePropertyRequest> {}
