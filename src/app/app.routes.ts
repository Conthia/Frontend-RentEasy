import { Routes } from '@angular/router';
import { authGuard, dashboardGuard } from './guards/auth.guard';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  { 
    path: 'login', 
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  { 
    path: 'register', 
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  { 
    path: 'properties', 
    loadComponent: () => import('./pages/properties/properties.component').then(m => m.PropertiesComponent)
  },
  { 
    path: 'create-property', 
    loadComponent: () => import('./pages/create-property/create-property.component').then(m => m.CreatePropertyComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'property/:id', 
    loadComponent: () => import('./pages/property-detail/property-detail.component').then(m => m.PropertyDetailComponent)
  },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [dashboardGuard]
  },
  { 
    path: 'profile', 
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'contact', 
    loadComponent: () => import('./pages/contact/contact').then(m => m.ContactComponent)
  },
  { 
    path: 'admin/contactos', 
    loadComponent: () => import('./admin-contactos/admin-contactos.component').then(m => m.AdminContactosComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '' }
];