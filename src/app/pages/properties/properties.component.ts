import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PropertyService } from '../../services/property.service';
import { AuthService } from '../../services/auth.service';
import { Property } from '../../models/property.model';
import { PropertyCardComponent } from '../../components/property-card/property-card.component';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-properties',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PropertyCardComponent, HeaderComponent],
  templateUrl: './properties.component.html',
  styleUrls: ['./properties.component.scss']
})
export class PropertiesComponent implements OnInit {
  properties: Property[] = [];
  filteredProperties: Property[] = [];
  isLoading = false;
  searchTerm = '';
  selectedCity = '';
  viewMode: 'grid' | 'table' = 'grid';

  constructor(
    private propertyService: PropertyService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadProperties();
  }

  loadProperties(): void {
    this.isLoading = true;
    // En Properties mostramos TODAS las propiedades
    this.propertyService.getAvailableProperties().subscribe({
      next: (properties) => {
        this.properties = properties;
        this.filteredProperties = properties;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading properties:', error);
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      this.filteredProperties = this.properties.filter(p => 
        p.titulo?.toLowerCase().includes(searchLower) ||
        p.ciudad?.toLowerCase().includes(searchLower) ||
        p.direccion?.toLowerCase().includes(searchLower) ||
        p.descripcion?.toLowerCase().includes(searchLower)
      );
    } else {
      this.filteredProperties = this.properties;
    }
  }

  onCityFilter(city: string): void {
    this.selectedCity = city;
    if (city) {
      this.filteredProperties = this.properties.filter(p => p.ciudad === city);
    } else {
      this.filteredProperties = this.properties;
    }
  }

  canCreateProperty(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.rol === 'ADMIN' || user?.rol === 'PROPIETARIO';
  }

  onPropertyDelete(id: number): void {
    this.propertyService.deleteProperty(id).subscribe({
      next: () => {
        alert('Propiedad eliminada exitosamente');
        this.loadProperties();
      },
      error: (error) => {
        console.error('Error deleting property:', error);
        alert('Error al eliminar la propiedad: ' + (error.error?.message || 'Error desconocido'));
      }
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filteredProperties = this.properties;
  }

  switchView(mode: 'grid' | 'table'): void {
    this.viewMode = mode;
  }

  getImageUrl(property: Property): string {
    if (property.imagenUrls && Array.isArray(property.imagenUrls) && property.imagenUrls.length > 0) {
      const firstUrl = property.imagenUrls[0];
      if (firstUrl && firstUrl.startsWith('http')) {
        return firstUrl;
      }
    }
    return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }

  handleImageError(event: any): void {
    event.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }
}
