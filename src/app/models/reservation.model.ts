export interface Reservation {
  id: number;
  numeroOrdenUsuario?: number; // Número secuencial de la reserva para este usuario (1, 2, 3...)
  propiedadId: number;
  usuarioId: number;
  fechaInicio: string;
  fechaFin: string;
  montoTotal: number;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  comentarios?: string;
  fechaCreacion?: string;
  fechaConfirmacion?: string;
  fechaCancelacion?: string;
  motivoCancelacion?: string;
  diasEstadia?: number;
  usuarioNombre?: string;
  usuarioEmail?: string;
  propiedad?: {
    id: number;
    titulo: string;
    ciudad: string;
    direccion?: string;
    precioMensual?: number;
  };
}

export interface CreateReservationRequest {
  propiedadId: number;
  usuarioId: number;
  fechaInicio: string;
  fechaFin: string;
  comentarios?: string;
}

export interface UpdateReservationRequest extends Partial<CreateReservationRequest> {
  estado?: 'APROBADA' | 'RECHAZADA' | 'CANCELADA';
}
