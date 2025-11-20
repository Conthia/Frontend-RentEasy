import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Property } from '../../models/property.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-property-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './property-card.component.html',
  styleUrls: ['./property-card.component.scss']
})
export class PropertyCardComponent {
  @Input() property!: Property;
  @Output() onReserve = new EventEmitter<number>();
  @Output() onView = new EventEmitter<number>();
  @Output() onDelete = new EventEmitter<number>();

  constructor(private authService: AuthService) {}

  viewDetails() {
    this.onView.emit(this.property.id);
  }

  reserve() {
    this.onReserve.emit(this.property.id);
  }

  handleImageError(event: any): void {
    // Si falla la carga, usar imagen por defecto
    event.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }

  handleImageLoad(event: any): void {
    // Imagen cargada correctamente
    console.log('Imagen cargada:', this.property.titulo);
  }

  canDelete(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.rol === 'ADMIN' || user?.rol === 'PROPIETARIO';
  }

  deleteProperty(event: Event): void {
    // Prevenir que el click en el botón navegue a los detalles
    event.stopPropagation();
    
    if (confirm('¿Estás seguro de que quieres eliminar esta propiedad?')) {
      this.onDelete.emit(this.property.id);
    }
  }

  getImageUrl(): string {
    // Verificar si hay URLs de imagen
    if (this.property.imagenUrls && Array.isArray(this.property.imagenUrls) && this.property.imagenUrls.length > 0) {
      const firstUrl = this.property.imagenUrls[0];
      // Validar que la URL sea válida
      if (firstUrl && firstUrl.startsWith('http')) {
        return firstUrl;
      }
    }
    // Imagen por defecto si no hay URLs válidas
    return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }
}
