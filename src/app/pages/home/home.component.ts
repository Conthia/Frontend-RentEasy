import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PropertyService } from '../../services/property.service';
import { AuthService } from '../../services/auth.service';
import { Property } from '../../models/property.model';
import { PropertyCardComponent } from '../../components/property-card/property-card.component';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, PropertyCardComponent, HeaderComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  featuredProperties: Property[] = [];
  isLoading = true;
  isAuthenticated = false;

  constructor(
    private propertyService: PropertyService,
    private authService: AuthService
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = this.authService.isAuthenticated();
    });
  }

  ngOnInit(): void {
    this.loadFeaturedProperties();
  }

  loadFeaturedProperties(): void {
    this.isLoading = true;
    // En Home mostramos solo las primeras 6 propiedades destacadas
    this.propertyService.getAvailableProperties().subscribe({
      next: (properties) => {
        // Tomar solo las primeras 6 propiedades para destacarlas
        this.featuredProperties = properties.slice(0, 6);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading properties:', error);
        this.isLoading = false;
      }
    });
  }

  onPropertyView(id: number): void {
    // Navigate to property detail
  }

  onPropertyReserve(id: number): void {
    // Handle reservation
  }

  onPropertyDelete(id: number): void {
    this.propertyService.deleteProperty(id).subscribe({
      next: () => {
        alert('Propiedad eliminada exitosamente');
        this.loadFeaturedProperties();
      },
      error: (error) => {
        console.error('Error deleting property:', error);
        alert('Error al eliminar la propiedad');
      }
    });
  }

  canAccessDashboard(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.rol === 'ADMIN' || user?.rol === 'PROPIETARIO';
  }
}
