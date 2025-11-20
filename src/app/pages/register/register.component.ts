import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, HeaderComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      nombreCompleto: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: [''],  // Opcional
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: AbstractControl) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      // Separar nombre completo en nombre y apellido
      const nombreCompleto = this.registerForm.value.nombreCompleto?.trim() || '';
      const partes = nombreCompleto.split(' ').filter((p: string) => p.length > 0);
      const nombre = partes[0] || '';
      const apellido = partes.length > 1 ? partes.slice(1).join(' ') : '';

      const { email, telefono, password } = this.registerForm.value;

      // Preparar datos para el registro - NO enviar username
      // Limpiar y normalizar los datos
      const userData: any = {
        nombre: nombre.trim(),
        email: email.trim(),
        password: password
      };

      // Agregar apellido solo si no está vacío
      if (apellido && apellido.trim().length > 0) {
        userData.apellido = apellido.trim();
      }

      // Agregar telefono solo si no está vacío
      if (telefono && telefono.trim().length > 0) {
        userData.telefono = telefono.trim();
      }

      // Log para depuración
      console.log('Datos a enviar al backend:', userData);

      this.authService.register(userData).subscribe({
        next: (response) => {
              console.log('Registro exitoso:', response.message);
          
          // Después del registro exitoso, hacer login automático
          this.authService.login(email.trim(), password).subscribe({
            next: (loginResponse) => {
              this.isLoading = false;
                  console.log('Login automático exitoso después del registro');
              
              // Redirigir según el rol
              if (loginResponse.roles.includes('ROLE_ADMIN')) {
                // Solo el admin va al dashboard
                this.router.navigate(['/dashboard']);
              } else if (loginResponse.roles.includes('ROLE_PROPIETARIO')) {
                // Los propietarios también van al dashboard
                this.router.navigate(['/dashboard']);
              } else if (loginResponse.roles.includes('ROLE_INQUILINO')) {
                // Los inquilinos van a la página de inicio
                this.router.navigate(['/']);
              } else {
                this.router.navigate(['/']);
              }
            },
            error: (loginError) => {
              this.isLoading = false;
                  console.error('Error en login automático:', loginError);
              
              // Si el login automático falla, redirigir al login manual
              this.errorMessage = 'Registro exitoso, pero no se pudo iniciar sesión automáticamente. Por favor, inicia sesión manualmente.';
              this.router.navigate(['/login'], { 
                queryParams: { registered: 'true' } 
              });
            }
          });
        },
        error: (error) => {
          this.isLoading = false;
              console.error('Error completo en registro:', error);
          console.error('Error details:', error.error);
          
          // Mostrar mensaje de error más descriptivo
          if (error.error?.message) {
            this.errorMessage = error.error.message;
          } else if (error.error?.error) {
            this.errorMessage = error.error.error;
          } else {
            this.errorMessage = 'Error al registrar usuario. Por favor, verifica los datos e intenta nuevamente.';
          }
        }
      });
    }
  }
}
