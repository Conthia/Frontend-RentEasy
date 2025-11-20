import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { PropertyService } from '../../services/property.service';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-create-property',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, HeaderComponent],
  templateUrl: './create-property.component.html',
  styleUrls: ['./create-property.component.scss']
})
export class CreatePropertyComponent implements OnInit {
  propertyForm: FormGroup;
  imagenUrls: string[] = [];
  newImageUrl = '';
  showSuccessMessage = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private propertyService: PropertyService,
    private authService: AuthService,
    private router: Router
  ) {
    this.propertyForm = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(5)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      ciudad: ['', Validators.required],
      direccion: ['', Validators.required],
      precioMensual: ['', [Validators.required, Validators.min(1)]],
      numHabitaciones: ['', [Validators.required, Validators.min(0)]],
      numBanos: ['', [Validators.required, Validators.min(0)]],
      disponible: [true],
      metrosCuadrados: [''],
      tipoPropiedad: ['APARTAMENTO'],
      mascotasPermitidas: [false],
      fumadoresPermitidos: [false],
      garajeIncluido: [false],
      ascensor: [false],
      balconTerraza: [false]
    });
  }

  ngOnInit(): void {}

  addImage(): void {
    if (this.newImageUrl.trim()) {
      this.imagenUrls.push(this.newImageUrl.trim());
      this.newImageUrl = '';
    }
  }

  removeImage(index: number): void {
    this.imagenUrls.splice(index, 1);
  }

  handleImageError(event: any, index: number): void {
    event.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  }

  handleImageLoad(event: any): void {
    // Imagen cargada correctamente
  }

  onSubmit(): void {
    if (this.propertyForm.valid) {
      const currentUser = this.authService.getCurrentUser();
      if (!currentUser) {
        alert('Debes iniciar sesión para crear una propiedad');
        return;
      }

      this.isLoading = true;

      // Obtener valores del formulario
      const formValue = this.propertyForm.value;
      
      // Preparar datos con conversión de tipos
      const propertyData: any = {
        titulo: formValue.titulo?.trim(),
        descripcion: formValue.descripcion?.trim(),
        ciudad: formValue.ciudad?.trim(),
        direccion: formValue.direccion?.trim(),
        precioMensual: Number(formValue.precioMensual),
        numHabitaciones: Number(formValue.numHabitaciones),
        numBanos: Number(formValue.numBanos),
        disponible: formValue.disponible !== undefined ? formValue.disponible : true,
        tipoPropiedad: formValue.tipoPropiedad || 'APARTAMENTO',
        propietarioId: currentUser.id,
        // Campos opcionales
        mascotasPermitidas: formValue.mascotasPermitidas || false,
        fumadoresPermitidos: formValue.fumadoresPermitidos || false,
        garajeIncluido: formValue.garajeIncluido || false,
        ascensor: formValue.ascensor || false,
        balconTerraza: formValue.balconTerraza || false
      };

      // Solo incluir metrosCuadrados si tiene un valor válido
      if (formValue.metrosCuadrados && formValue.metrosCuadrados !== '') {
        const metros = Number(formValue.metrosCuadrados);
        if (!isNaN(metros) && metros > 0) {
          propertyData.metrosCuadrados = metros;
        }
      }

      // Solo incluir imagenUrls si hay imágenes
      if (this.imagenUrls.length > 0) {
        propertyData.imagenUrls = this.imagenUrls.filter(url => url.trim() !== '');
      }

      // Log para debug (solo en desarrollo)
      console.log('Enviando datos de propiedad:', propertyData);

      this.propertyService.createProperty(propertyData).subscribe({
        next: () => {
          this.isLoading = false;
          this.showSuccessMessage = true;
          
          // Redirigir a propiedades después de 2 segundos
          setTimeout(() => {
            this.router.navigate(['/properties']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error creating property:', error);
          console.error('Error details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.error?.message,
            error: error.error
          });
          
          let errorMessage = 'Error al crear la propiedad';
          if (error.error?.message) {
            errorMessage += ': ' + error.error.message;
          } else if (error.status === 500) {
            errorMessage += ': Error interno del servidor. Por favor, verifica que todos los campos estén correctamente completados.';
          } else if (error.status === 400) {
            errorMessage += ': Datos inválidos. Por favor, revisa el formulario.';
          } else if (error.status === 401) {
            errorMessage += ': No autorizado. Por favor, inicia sesión nuevamente.';
          }
          
          alert(errorMessage);
        }
      });
    } else {
      // Marcar todos los campos como touched para mostrar errores
      Object.keys(this.propertyForm.controls).forEach(key => {
        this.propertyForm.get(key)?.markAsTouched();
      });
      alert('Por favor, completa todos los campos requeridos correctamente.');
    }
  }
}

