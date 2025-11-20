import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ContactoService } from '../../services/contacto.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent],
  templateUrl: './contact.html',
  styleUrls: ['./contact.scss']
})
export class ContactComponent implements OnInit {
  contactoForm!: FormGroup;
  enviado = false;
  error = false;
  mensajeError = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private contactoService: ContactoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.contactoForm = this.fb.group({
      nombreCompleto: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.maxLength(20)]],
      asunto: ['', [Validators.required, Validators.maxLength(200)]],
      mensaje: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]]
    });
  }

  onSubmit(): void {
    if (this.contactoForm.valid) {
      this.loading = true;
      this.error = false;
      this.enviado = false;

      this.contactoService.enviarMensaje(this.contactoForm.value).subscribe({
        next: (response: any) => {
          this.enviado = true;
          this.loading = false;
          this.contactoForm.reset();
          
          // Opcional: Redirigir después de 3 segundos
          setTimeout(() => {
            this.enviado = false;
          }, 5000);
        },
        error: (err) => {
          this.error = true;
          this.loading = false;
          this.mensajeError = err.error?.mensaje || 'Error al enviar el mensaje. Por favor, intenta nuevamente.';
          console.error('Error al enviar mensaje:', err);
        }
      });
    } else {
      // Marcar todos los campos como touched para mostrar errores
      Object.keys(this.contactoForm.controls).forEach(key => {
        this.contactoForm.get(key)?.markAsTouched();
      });
    }
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.contactoForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  getMensajeError(campo: string): string {
    const control = this.contactoForm.get(campo);
    if (control?.errors) {
      // Mapeo de nombres de campos a nombres legibles
      const nombresCampos: { [key: string]: string } = {
        'nombreCompleto': 'El nombre completo',
        'email': 'El correo electrónico',
        'telefono': 'El teléfono',
        'asunto': 'El asunto',
        'mensaje': 'El mensaje'
      };

      const nombreCampo = nombresCampos[campo] || campo;

      if (control.errors['required']) {
        return `${nombreCampo} es obligatorio`;
      }
      if (control.errors['email']) {
        return 'El correo electrónico no es válido';
      }
      if (control.errors['minlength']) {
        const requiredLength = control.errors['minlength'].requiredLength;
        return `${nombreCampo} debe tener al menos ${requiredLength} caracteres`;
      }
      if (control.errors['maxlength']) {
        const requiredLength = control.errors['maxlength'].requiredLength;
        return `${nombreCampo} no puede exceder ${requiredLength} caracteres`;
      }
    }
    return '';
  }
}
