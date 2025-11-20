import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Property } from '../../models/property.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reservation-form.component.html',
  styleUrls: ['./reservation-form.component.scss']
})
export class ReservationFormComponent {
  @Input() property!: Property;
  @Output() onReservationSubmit = new EventEmitter<any>();

  reservationForm: FormGroup;
  isAuthenticated = false;
  
  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.reservationForm = this.fb.group({
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required]
    });

    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = this.authService.isAuthenticated();
    });
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      const formData = this.reservationForm.value;
      const dias = this.calculateDays(formData.fechaInicio, formData.fechaFin);
      const precioTotal = (dias / 30) * this.property.precioMensual;
      
      this.onReservationSubmit.emit({
        ...formData,
        precioTotal: Math.round(precioTotal)
      });
    }
  }

  calculateDays(fechaInicio: string, fechaFin: string): number {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    const diffTime = Math.abs(fin.getTime() - inicio.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }
}
