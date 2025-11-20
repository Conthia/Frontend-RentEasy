import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { PropertyService } from '../../services/property.service';
import { ReviewService } from '../../services/review.service';
import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';
import { Property } from '../../models/property.model';
import { Review } from '../../models/review.model';
import { User } from '../../models/user.model';
import { HeaderComponent } from '../../components/header/header.component';
import { ReservationFormComponent } from '../../components/reservation-form/reservation-form.component';
import { ReviewCardComponent } from '../../components/review-card/review-card.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HeaderComponent, ReservationFormComponent, ReviewCardComponent],
  templateUrl: './property-detail.component.html',
  styleUrls: ['./property-detail.component.scss']
})
export class PropertyDetailComponent implements OnInit {
  property!: Property;
  reviews: Review[] = [];
  isLoading = false;
  showReviewForm = false;
  showReservationSuccess = false;
  newReview = {
    puntuacion: 5,
    comentario: ''
  };
  currentUser: User | null = null;

  constructor(
    private route: ActivatedRoute,
    private propertyService: PropertyService,
    private reviewService: ReviewService,
    private reservationService: ReservationService,
    private authService: AuthService
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProperty(parseInt(id));
      this.loadReviews(parseInt(id));
    }
  }

  loadProperty(id: number): void {
    this.isLoading = true;
    this.propertyService.getPropertyById(id).subscribe({
      next: (property) => {
        this.property = property;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading property:', error);
        this.isLoading = false;
      }
    });
  }

  loadReviews(propertyId: number): void {
    this.reviewService.getReviewsByProperty(propertyId).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
      },
      error: (error) => {
        console.error('Error loading reviews:', error);
      }
    });
  }

  getServices(): string[] {
    const services: string[] = [];
    if (this.property.mascotasPermitidas) services.push('Mascotas permitidas');
    if (this.property.fumadoresPermitidos) services.push('Fumadores permitidos');
    if (this.property.garajeIncluido) services.push('Garaje incluido');
    if (this.property.ascensor) services.push('Ascensor');
    if (this.property.balconTerraza) services.push('Balcón/Terraza');
    return services;
  }

  getImageUrl(): string {
    if (this.property.imagenUrls && Array.isArray(this.property.imagenUrls) && this.property.imagenUrls.length > 0) {
      const firstUrl = this.property.imagenUrls[0];
      if (firstUrl && firstUrl.startsWith('http')) {
        return firstUrl;
      }
    }
    return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }

  handleImageError(event: any): void {
    event.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }

  handleImageLoad(event: any): void {
    console.log('Imagen del detalle cargada:', this.property.titulo);
  }

  onReservationSubmit(reservationData: any): void {
    if (!this.currentUser) {
      alert('Debes iniciar sesión para realizar una reserva.');
      return;
    }
    
    this.reservationService.createReservation({
      propiedadId: this.property.id,
      usuarioId: this.currentUser.id,
      ...reservationData
    }).subscribe({
      next: () => {
        this.showReservationSuccess = true;
        // Ocultar el mensaje después de 5 segundos
        setTimeout(() => {
          this.showReservationSuccess = false;
        }, 5000);
      },
      error: (error) => {
        console.error('Error creating reservation:', error);
        alert('Error al crear la reserva');
      }
    });
  }

  canLeaveReview(): boolean {
    // Solo los inquilinos pueden dejar reseñas
    return this.currentUser !== null && this.currentUser.rol === 'INQUILINO';
  }

  toggleReviewForm(): void {
    if (!this.currentUser) {
      alert('Debes iniciar sesión para dejar una reseña');
      return;
    }
    if (!this.canLeaveReview()) {
      alert('Solo los inquilinos pueden dejar reseñas');
      return;
    }
    this.showReviewForm = !this.showReviewForm;
  }

  setRating(rating: number): void {
    this.newReview.puntuacion = rating;
  }

  submitReview(): void {
    if (!this.currentUser) {
      alert('Debes iniciar sesión para dejar una reseña');
      return;
    }

    if (!this.canLeaveReview()) {
      alert('Solo los inquilinos pueden dejar reseñas');
      return;
    }

    if (!this.newReview.comentario.trim()) {
      alert('Por favor, escribe un comentario');
      return;
    }

    if (this.newReview.comentario.trim().length < 5) {
      alert('El comentario debe tener al menos 5 caracteres');
      return;
    }

    // Incluir el usuarioId ya que el backend lo requiere para la validación
    const reviewData = {
      propiedadId: this.property.id,
      usuarioId: this.currentUser.id,
      puntuacion: this.newReview.puntuacion,
      comentario: this.newReview.comentario.trim()
    };

    console.log('Datos de la reseña a enviar:', reviewData);
    console.log('Endpoint:', `${environment.apiUrl}/resenas`);

    this.reviewService.createReview(reviewData).subscribe({
      next: (review) => {
        alert('Reseña creada exitosamente');
        // Recargar las reseñas para obtener todas las actualizadas
        this.loadReviews(this.property.id);
        this.newReview = { puntuacion: 5, comentario: '' };
        this.showReviewForm = false;
      },
      error: (error) => {
        console.error('Error creando reseña:', error);
        console.error('Detalles del error:', error.error);
        
        let errorMessage = 'Error al crear la reseña';
        if (error.error?.message) {
          errorMessage += ': ' + error.error.message;
        } else if (error.error?.error) {
          errorMessage += ': ' + error.error.error;
        }
        
        alert(errorMessage);
      }
    });
  }

  onRentClick(): void {
    if (!this.currentUser) {
      alert('Por favor inicia sesión para contactar al propietario');
      return;
    }

    // Obtener información de contacto del propietario
    let mensaje = `Hola, estoy interesado en alquilar la propiedad "${this.property.titulo}" ubicada en ${this.property.ciudad}.\n\n`;
    mensaje += `¿Podría brindarme más información sobre la disponibilidad y términos de alquiler?\n\n`;
    mensaje += `Gracias por su atención.`;

    console.log('Información del propietario:', {
      nombre: this.property.propietarioNombre,
      email: this.property.propietarioEmail,
      telefono: this.property.propietarioTelefono
    });

    // Mostrar información de contacto
    if (this.property.propietarioEmail || this.property.propietarioTelefono) {
      let contactoInfo = 'Contacta al propietario:\n\n';
      if (this.property.propietarioEmail) {
        contactoInfo += `Email: ${this.property.propietarioEmail}\n`;
      }
      if (this.property.propietarioTelefono) {
        contactoInfo += `Teléfono: ${this.property.propietarioTelefono}\n`;
      }
      alert(contactoInfo);
    } else {
      alert('Información de contacto no disponible. Por favor, usa el formulario de contacto de la plataforma.');
    }
  }
}
