import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-area-cliente',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './area-cliente.component.html',
  styles: ``
})
export class AreaClienteComponent implements OnInit {
  activeTab: 'reservas' | 'consentimientos' | 'perfil' = 'reservas';

  userProfile: any = {
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    centroFavorito: 'Barajas'
  };

  reservas: any[] = [];

  constructor(private toastService: ToastService, private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.userProfile = JSON.parse(storedUser);
      this.loadReservas();
    } else {
      this.router.navigate(['/login']);
      return;
    }
  }

  loadReservas() {
    this.http.get<any[]>(`http://localhost:5085/api/reservas/${encodeURIComponent(this.userProfile.email)}`).subscribe({
      next: (data) => {
        this.reservas = data ? data.reverse() : [];
      },
      error: (err) => console.error('Error cargando reservas', err)
    });
  }

  downloadPdf(base64Data: string, fileName: string) {
    if (!base64Data) {
      this.toastService.show('No hay PDF disponible para esta reserva.', 'error');
      return;
    }
    const a = document.createElement('a');
    a.href = base64Data;
    a.download = fileName;
    a.click();
    this.toastService.show('Descargando entradas...');
  }

  setTab(tab: 'reservas' | 'consentimientos' | 'perfil') {
    this.activeTab = tab;
  }

  saveProfile() {
    localStorage.setItem('currentUser', JSON.stringify(this.userProfile));
    this.toastService.show('Datos de perfil actualizados correctamente.');
  }

  action(msg: string) {
    this.toastService.show(msg);
  }

  logout() {
    localStorage.removeItem('currentUser');
    this.toastService.show('Sesión cerrada.');
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 1000);
  }
}

