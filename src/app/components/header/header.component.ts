import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  currentUser: User | null = null;
  isLoginPage = false;
  isRegisterPage = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Detectar si estamos en la página de login o registro
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      this.isLoginPage = url === '/login';
      this.isRegisterPage = url === '/register';
    });

    // Verificar la ruta actual al cargar el componente
    const currentUrl = this.router.url;
    this.isLoginPage = currentUrl === '/login';
    this.isRegisterPage = currentUrl === '/register';
  }

  logout() {
    this.authService.logout();
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  hasRole(role: 'ADMIN' | 'PROPIETARIO' | 'INQUILINO'): boolean {
    return this.authService.hasRole(role);
  }

  canAccessDashboard(): boolean {
    // Permitir acceso al dashboard a todos los usuarios autenticados
    return this.currentUser !== null;
  }
}
