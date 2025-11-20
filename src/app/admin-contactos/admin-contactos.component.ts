import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ContactoService, Contacto } from '../services/contacto.service';
import { HeaderComponent } from '../components/header/header.component';

@Component({
  selector: 'app-admin-contactos',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  templateUrl: './admin-contactos.component.html',
  styleUrls: ['./admin-contactos.component.scss']
})
export class AdminContactosComponent implements OnInit {
  mensajes: Contacto[] = [];
  loading = true;
  filtro = 'todos'; // 'todos', 'noLeidos', 'noRespondidos'
  mensajesNoLeidos = 0;
  mensajesNoRespondidos = 0;

  constructor(
    private contactoService: ContactoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarMensajes();
    this.cargarEstadisticas();
  }

  cargarMensajes(): void {
    this.loading = true;
    this.contactoService.obtenerTodos().subscribe({
      next: (data) => {
        this.mensajes = Array.isArray(data) ? data : [];
        this.loading = false;
      },
      error: (err) => {
        // Si es 403, el usuario no tiene permisos o el backend no está configurado
        if (err.status === 403) {
          this.mensajes = [];
        }
        this.loading = false;
      }
    });
  }

  cargarEstadisticas(): void {
    this.contactoService.contarNoLeidos().subscribe({
      next: (data) => {
        this.mensajesNoLeidos = data.total || 0;
      },
      error: (err) => {
        // Si es 403, el usuario no tiene permisos o el backend no está configurado
        if (err.status !== 403) {
          console.error('Error al cargar estadísticas de no leídos:', err);
        }
        this.mensajesNoLeidos = 0;
      }
    });

    this.contactoService.contarNoRespondidos().subscribe({
      next: (data) => {
        this.mensajesNoRespondidos = data.total || 0;
      },
      error: (err) => {
        // Si es 403, el usuario no tiene permisos o el backend no está configurado
        if (err.status !== 403) {
          console.error('Error al cargar estadísticas de no respondidos:', err);
        }
        this.mensajesNoRespondidos = 0;
      }
    });
  }

  filtrarMensajes(): Contacto[] {
    if (this.filtro === 'noLeidos') {
      return this.mensajes.filter(m => !m.leido);
    } else if (this.filtro === 'noRespondidos') {
      return this.mensajes.filter(m => !m.respondido);
    }
    return this.mensajes;
  }

  cambiarFiltro(filtro: string): void {
    this.filtro = filtro;
  }

  marcarComoLeido(id: number): void {
    this.contactoService.marcarComoLeido(id).subscribe({
      next: () => {
        this.cargarMensajes();
        this.cargarEstadisticas();
      },
      error: (err) => {
        console.error('Error al marcar como leído:', err);
      }
    });
  }

  marcarComoRespondido(id: number): void {
    this.contactoService.marcarComoRespondido(id).subscribe({
      next: () => {
        this.cargarMensajes();
        this.cargarEstadisticas();
      },
      error: (err) => {
        console.error('Error al marcar como respondido:', err);
      }
    });
  }

  eliminarMensaje(id: number): void {
    if (confirm('¿Estás seguro de eliminar este mensaje?')) {
      this.contactoService.eliminar(id).subscribe({
        next: () => {
          this.cargarMensajes();
          this.cargarEstadisticas();
        },
        error: (err) => {
          console.error('Error al eliminar mensaje:', err);
        }
      });
    }
  }
}

