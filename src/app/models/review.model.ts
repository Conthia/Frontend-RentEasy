export interface Review {
  id: number;
  propiedadId: number;
  usuarioId: number;
  puntuacion: number;
  comentario: string;
  fecha?: string;
  fechaCreacion?: string;
  verificada?: boolean;
  visible?: boolean;
  usuarioNombre?: string;
  propiedad?: {
    id: number;
    titulo: string;
    ciudad: string;
  };
}

export interface CreateReviewRequest {
  propiedadId: number;
  usuarioId?: number;  // Opcional, el backend puede obtenerlo de la sesión
  puntuacion: number;
  comentario: string;
}

export interface UpdateReviewRequest extends Partial<CreateReviewRequest> {}
