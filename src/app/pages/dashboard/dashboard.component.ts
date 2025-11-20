import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { PropertyService } from '../../services/property.service';
import { ReservationService } from '../../services/reservation.service';
import { ContactoService, Contacto } from '../../services/contacto.service';
import { User } from '../../models/user.model';
import { Property } from '../../models/property.model';
import { Reservation } from '../../models/reservation.model';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  properties: Property[] = [];
  reservations: Reservation[] = [];
  filteredReservations: Reservation[] = [];
  selectedFilter: 'all' | 'pending' | 'confirmed' | 'cancelled' | 'history' = 'all';
  loadingPdfReservaId: number | null = null; // Para rastrear qué reserva está cargando el PDF
  historyCount: number = 0; // Contador del historial desde el backend
  showConfirmModal = false;
  reservationToConfirm: number | null = null;
  showConfirmSuccess = false;
  private routerSubscription?: Subscription;
  mensajes: Contacto[] = [];
  mensajesNoLeidos = 0;
  loadingMensajes = false;
  stats = {
    totalProperties: 0,
    totalReservations: 0,
    pendingReservations: 0,
    confirmedReservations: 0,
    cancelledReservations: 0
  };

  constructor(
    private authService: AuthService,
    private propertyService: PropertyService,
    private reservationService: ReservationService,
    private contactoService: ContactoService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    // Obtener el usuario actual inmediatamente
    this.currentUser = this.authService.getCurrentUser();
    
    // Suscribirse a cambios del usuario
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      // Recargar datos cuando cambia el usuario
      if (user) {
        this.loadData();
      }
    });

    // Escuchar eventos de navegación para recargar datos cuando se navega al dashboard
    // Solo recargar si venimos de otra ruta (no si ya estamos en el dashboard)
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      // Solo recargar si navegamos al dashboard desde otra página
      if (url === '/dashboard' && !url.includes('#')) {
        // Asegurar que tenemos el usuario actual antes de cargar datos
        const user = this.authService.getCurrentUser();
        if (user && user.id !== this.currentUser?.id) {
          this.currentUser = user;
          this.loadData();
        } else if (user) {
          // Si es el mismo usuario, solo actualizar contadores, no recargar todo
          this.updatePropertyCount();
        }
      }
    });
  }

  ngOnInit(): void {
    // Asegurar que tenemos el usuario actual antes de cargar datos
    if (!this.currentUser) {
      this.currentUser = this.authService.getCurrentUser();
    }
    this.loadData();
    
    // Si es ADMIN, cargar mensajes
    if (this.currentUser?.rol === 'ADMIN') {
      this.cargarMensajes();
    }
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  loadData(): void {
    // Asegurar que tenemos el usuario actual
    if (!this.currentUser) {
      this.currentUser = this.authService.getCurrentUser();
    }

    if (this.currentUser?.id) {
      // Si es ADMIN o PROPIETARIO, carga sus propiedades y el contador
      if (this.currentUser.rol === 'ADMIN' || this.currentUser.rol === 'PROPIETARIO') {
        // Cargar propiedades
        this.propertyService.getProperties().subscribe({
          next: (properties) => {
            // Asegurar que sea un array
            if (Array.isArray(properties)) {
              this.properties = properties;
              this.stats.totalProperties = properties.length;
            } else {
              console.warn('El backend devolvió un objeto en lugar de un array para propiedades');
              this.properties = [];
              this.stats.totalProperties = 0;
            }
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al cargar propiedades:', error);
            this.properties = [];
            this.stats.totalProperties = 0;
          }
        });

        // Cargar contador de propiedades desde el backend
        this.propertyService.contarPropiedadesPorPropietario(this.currentUser.id).subscribe({
          next: (count) => {
            this.stats.totalProperties = count || 0;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al contar propiedades:', error);
            // Fallback: usar el conteo local
            this.stats.totalProperties = this.properties.length;
          }
        });
      }

      // Cargar reservas según el rol
      if (this.currentUser.rol === 'ADMIN') {
        // ADMIN ve todas las reservas
        this.reservationService.getReservations().subscribe({
          next: (reservations) => {
            // Asegurar que sea un array
            if (Array.isArray(reservations)) {
              this.reservations = reservations;
            } else {
              console.warn('El backend devolvió un objeto en lugar de un array para reservas');
              this.reservations = [];
            }
            this.updateStats();
            this.applyCurrentFilter();
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al cargar reservas:', error);
            this.reservations = [];
            this.filteredReservations = [];
            this.cdr.detectChanges();
          }
        });
      } else {
        // PROPIETARIO e INQUILINO ven solo sus reservas
        this.reservationService.getReservationsByUser(this.currentUser.id).subscribe({
          next: (reservations) => {
            // Asegurar que sea un array
            if (Array.isArray(reservations)) {
              this.reservations = reservations;
            } else {
              console.warn('El backend devolvió un objeto en lugar de un array para reservas del usuario');
              this.reservations = [];
            }
            this.updateStats();
            this.applyCurrentFilter();
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al cargar reservas del usuario:', error);
            this.reservations = [];
            this.filteredReservations = [];
            this.cdr.detectChanges();
          }
        });
      }
    } else {
      // Si no hay usuario, limpiar datos
      this.reservations = [];
      this.filteredReservations = [];
      this.properties = [];
    }
  }

  updateStats(): void {
    // Asegurar que reservations sea un array antes de usar métodos de array
    if (!Array.isArray(this.reservations)) {
      console.warn('reservations no es un array en updateStats, inicializando como array vacío');
      this.reservations = [];
    }
    
    this.stats.totalReservations = this.reservations.length;
    this.stats.pendingReservations = this.reservations.filter(r => r.estado === 'PENDIENTE').length;
    this.stats.confirmedReservations = this.reservations.filter(r => r.estado === 'CONFIRMADA').length;
    this.stats.cancelledReservations = this.reservations.filter(r => r.estado === 'CANCELADA').length;
    
    // Actualizar contador de propiedades desde el backend
    this.updatePropertyCount();
    
    // Contar historial desde el backend
    if (this.currentUser?.rol === 'ADMIN') {
      this.reservationService.contarHistorial().subscribe({
        next: (count) => {
          this.historyCount = count || 0;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error al contar historial:', error);
          this.historyCount = 0;
        }
      });
    } else if (this.currentUser?.id) {
      this.reservationService.contarHistorialPorUsuario(this.currentUser.id).subscribe({
        next: (count) => {
          this.historyCount = count || 0;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error al contar historial del usuario:', error);
          this.historyCount = 0;
        }
      });
    }
  }

  // Método para actualizar solo el contador de propiedades
  updatePropertyCount(): void {
    if (this.currentUser?.id && (this.currentUser.rol === 'ADMIN' || this.currentUser.rol === 'PROPIETARIO')) {
      this.propertyService.contarPropiedadesPorPropietario(this.currentUser.id).subscribe({
        next: (count) => {
          this.stats.totalProperties = count || 0;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error al contar propiedades:', error);
          // Fallback: usar el conteo local
          this.stats.totalProperties = this.properties.length;
        }
      });
    }
  }

  applyCurrentFilter(): void {
    // Si el filtro es "history", usar el endpoint del backend
    if (this.selectedFilter === 'history') {
      if (this.currentUser?.rol === 'ADMIN') {
        // ADMIN: obtener historial completo (incluye todo: confirmadas, canceladas, etc.)
        this.reservationService.getHistorial().subscribe({
          next: (historial) => {
            // Asegurar que sea un array
            if (Array.isArray(historial)) {
              // Mostrar todo el historial tal como viene del backend
              // Incluye todas las reservas finalizadas (confirmadas terminadas, canceladas, etc.)
              this.filteredReservations = historial;
            } else {
              console.warn('El backend devolvió un objeto en lugar de un array para historial');
              this.filteredReservations = [];
            }
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al cargar historial:', error);
            this.filteredReservations = [];
            this.cdr.detectChanges();
          }
        });
      } else if (this.currentUser?.id) {
        // Usuario: obtener su historial completo (incluye todo: confirmadas, canceladas, etc.)
        this.reservationService.getHistorialPorUsuario(this.currentUser.id).subscribe({
          next: (historial) => {
            // Asegurar que sea un array
            if (Array.isArray(historial)) {
              // Mostrar todo el historial tal como viene del backend
              // Incluye todas las reservas finalizadas (confirmadas terminadas, canceladas, etc.)
              this.filteredReservations = historial;
            } else {
              console.warn('El backend devolvió un objeto en lugar de un array para historial del usuario');
              this.filteredReservations = [];
            }
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error al cargar historial del usuario:', error);
            this.filteredReservations = [];
            this.cdr.detectChanges();
          }
        });
      } else {
        this.filteredReservations = [];
      }
      return;
    }

    // Para otros filtros, usar el array local
    // Asegurar que reservations sea un array
    if (!Array.isArray(this.reservations) || this.reservations.length === 0) {
      this.filteredReservations = [];
      return;
    }

    // Crear una nueva referencia del array para forzar la detección de cambios
    switch (this.selectedFilter) {
      case 'pending':
        this.filteredReservations = [...this.reservations.filter(r => r.estado === 'PENDIENTE')];
        break;
      case 'confirmed':
        this.filteredReservations = [...this.reservations.filter(r => r.estado === 'CONFIRMADA')];
        break;
      case 'cancelled':
        this.filteredReservations = [...this.reservations.filter(r => r.estado === 'CANCELADA')];
        break;
      default:
        this.filteredReservations = [...this.reservations];
    }
    
    // Asegurar que filteredReservations siempre sea un array
    if (!Array.isArray(this.filteredReservations)) {
      console.warn('filteredReservations no es un array, inicializando como array vacío');
      this.filteredReservations = [];
    }
  }

  getDashboardTitle(): string {
    if (this.currentUser?.rol === 'ADMIN') {
      return 'Panel de Administración';
    } else if (this.currentUser?.rol === 'PROPIETARIO') {
      return 'Mis Propiedades';
    } else {
      return 'Mis Reservas';
    }
  }

  canCreateProperty(): boolean {
    return this.currentUser?.rol === 'ADMIN' || this.currentUser?.rol === 'PROPIETARIO';
  }

  isAdmin(): boolean {
    return this.currentUser?.rol === 'ADMIN';
  }

  scrollToReservations(): void {
    const element = document.getElementById('reservations-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  filterReservations(filter: 'all' | 'pending' | 'confirmed' | 'cancelled' | 'history'): void {
    this.selectedFilter = filter;
    this.applyCurrentFilter();
    // Forzar detección de cambios
    this.cdr.detectChanges();
  }

  getPendingCount(): number {
    if (!Array.isArray(this.reservations)) return 0;
    return this.reservations.filter(r => r.estado === 'PENDIENTE').length;
  }

  getConfirmedCount(): number {
    if (!Array.isArray(this.reservations)) return 0;
    return this.reservations.filter(r => r.estado === 'CONFIRMADA').length;
  }

  getCancelledCount(): number {
    if (!Array.isArray(this.reservations)) return 0;
    return this.reservations.filter(r => r.estado === 'CANCELADA').length;
  }

  getHistoryCount(): number {
    // Usar el contador del historial desde el backend
    return this.historyCount;
  }

  getPropertyTitle(propertyId: number): string {
    if (!propertyId) return '-';
    const property = this.properties.find(p => p.id === propertyId);
    return property ? property.titulo : 'Propiedad #' + propertyId;
  }

  getReservationUserName(reservation: Reservation): string {
    if (reservation.usuarioNombre) {
      return reservation.usuarioNombre;
    }
    if (reservation.usuarioId) {
      return 'Usuario #' + reservation.usuarioId;
    }
    return '-';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      return date.toLocaleDateString('es-ES');
    } catch {
      return '-';
    }
  }

  // Formatear monto a 2 decimales
  formatMonto(monto: number | null | undefined): string {
    if (!monto && monto !== 0) return '-';
    return '$' + monto.toFixed(2);
  }

  // Obtener número de reserva (numeroOrdenUsuario o índice)
  getNumeroReserva(reservation: Reservation, index: number): number {
    // Si el backend devuelve numeroOrdenUsuario, usarlo
    if (reservation.numeroOrdenUsuario) {
      return reservation.numeroOrdenUsuario;
    }
    // Si no, usar el índice del array + 1
    return index + 1;
  }

  confirmReservation(id: number): void {
    this.reservationToConfirm = id;
    this.showConfirmModal = true;
  }

  handleConfirmReservation(): void {
    if (this.reservationToConfirm) {
      const id = this.reservationToConfirm;
      this.showConfirmModal = false;
      
      this.reservationService.confirmReservation(id).subscribe({
        next: () => {
          // Actualizar la reserva localmente sin recargar todo
          const reservation = this.reservations.find(r => r.id === id);
          if (reservation) {
            reservation.estado = 'CONFIRMADA';
            this.updateStats();
            this.applyCurrentFilter();
          }
          this.showConfirmSuccess = true;
          // Ocultar el mensaje después de 4 segundos
          setTimeout(() => {
            this.showConfirmSuccess = false;
          }, 4000);
        },
        error: (error) => {
          console.error('Error confirming reservation:', error);
          alert('Error al confirmar la reserva');
        }
      });
      
      this.reservationToConfirm = null;
    }
  }

  cancelConfirmModal(): void {
    this.showConfirmModal = false;
    this.reservationToConfirm = null;
  }

  cancelReservation(id: number): void {
    const motivo = prompt('Ingrese el motivo de cancelación:');
    if (motivo !== null) {
      this.reservationService.cancelReservation(id, motivo).subscribe({
        next: () => {
          // Actualizar la reserva localmente sin recargar todo
          const reservation = this.reservations.find(r => r.id === id);
          if (reservation) {
            reservation.estado = 'CANCELADA';
            if (motivo) {
              reservation.motivoCancelacion = motivo;
            }
            this.updateStats();
            this.applyCurrentFilter();
          }
          alert('Reserva cancelada exitosamente');
        },
        error: (error) => {
          console.error('Error cancelling reservation:', error);
          alert('Error al cancelar la reserva');
        }
      });
    }
  }

  // Método para descargar el PDF
  descargarContrato(reservaId: number): void {
    this.loadingPdfReservaId = reservaId;
    this.reservationService.descargarContratoPdf(reservaId).subscribe({
      next: (blob: Blob) => {
        // Crear un enlace temporal para descargar el archivo
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `contrato_reserva_${reservaId}.pdf`;
        document.body.appendChild(link);
        link.click();
        
        // Limpiar
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.loadingPdfReservaId = null;
      },
      error: (error) => {
        console.error('Error al descargar el contrato:', error);
        alert('Error al descargar el contrato. Por favor, intente nuevamente.');
        this.loadingPdfReservaId = null;
      }
    });
  }

  // Método para abrir el PDF en una nueva pestaña
  verContrato(reservaId: number): void {
    this.loadingPdfReservaId = reservaId;
    this.reservationService.descargarContratoPdf(reservaId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        // Opcional: limpiar después de un tiempo
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
        this.loadingPdfReservaId = null;
      },
      error: (error) => {
        console.error('Error al abrir el contrato:', error);
        alert('Error al abrir el contrato. Por favor, intente nuevamente.');
        this.loadingPdfReservaId = null;
      }
    });
  }

  // Método para verificar si una reserva está cargando el PDF
  isLoadingPdf(reservaId: number): boolean {
    return this.loadingPdfReservaId === reservaId;
  }

  // Métodos para mensajes de contacto
  cargarMensajes(): void {
    this.loadingMensajes = true;
    this.contactoService.obtenerTodos().subscribe({
      next: (data) => {
        this.mensajes = Array.isArray(data) ? data : [];
        this.mensajesNoLeidos = this.mensajes.filter(m => !m.leido).length;
        this.loadingMensajes = false;
      },
      error: (err) => {
        // Si es 403, el usuario no tiene permisos o el backend no está configurado
        if (err.status === 403) {
          this.mensajes = [];
          this.mensajesNoLeidos = 0;
        }
        this.loadingMensajes = false;
      }
    });
  }

  marcarComoLeido(id: number): void {
    this.contactoService.marcarComoLeido(id).subscribe({
      next: () => {
        this.cargarMensajes();
      },
      error: (err) => {
        console.error('Error al marcar como leído:', err);
      }
    });
  }

  verTodosMensajes(): void {
    this.router.navigate(['/admin/contactos']);
  }

  get usuarioRol(): string | undefined {
    return this.currentUser?.rol;
  }
}
