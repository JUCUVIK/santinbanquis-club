import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-reserva',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reserva.component.html',
  styles: ``
})
export class ReservaComponent implements OnInit {
  centro = '';
  fecha = '';
  hora = '';
  entradas: any[] = [];
  centros: any[] = [];
  tarifasGlobales: any[] = [];

  constructor(
    private router: Router, 
    private route: ActivatedRoute, 
    private http: HttpClient,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      this.toastService.show('Debes iniciar sesión para hacer una reserva.');
      this.router.navigate(['/login']);
      return;
    }

    // Cargar Centros y Tarifas
    this.http.get<any[]>('http://localhost:5085/api/centros').subscribe({
      next: (centrosData) => {
        this.centros = centrosData || [];

        this.http.get<any[]>('http://localhost:5085/api/tarifas').subscribe({
          next: (tarifasData) => {
            this.tarifasGlobales = tarifasData || [];
            this.inicializarEntradas();
            this.verificarQueryParams();
          },
          error: (err) => console.error('Error cargando tarifas', err)
        });
      },
      error: (err) => console.error('Error cargando centros', err)
    });
  }

  inicializarEntradas() {
    this.entradas = this.tarifasGlobales.map(t => ({
      id: t._id || t.id,
      tipo: t.nombre + (t.categoria ? ' (' + t.categoria + ')' : ''),
      precio: t.precio,
      cantidad: 0,
      destacado: t.destacado,
      etiquetaDestacado: t.etiquetaDestacado
    }));
  }

  verificarQueryParams() {
    this.route.queryParamMap.subscribe(params => {
      const centroId = params.get('centroId');
      const tarifaId = params.get('tarifaId');

      if (centroId) {
        this.centro = centroId;
        this.onCentroChange(); 
      }

      if (tarifaId) {
        const entrada = this.entradas.find(e => e.id === tarifaId);
        if (entrada) {
          entrada.cantidad = 1;
        }
      }
    });
  }

  onCentroChange() {
    const centroSelec = this.centros.find(c => (c._id || c.id) === this.centro);
    if (centroSelec && centroSelec.tarifasIds && centroSelec.tarifasIds.length > 0) {
      // Filtrar las entradas para que solo muestren las tarifas correspondientes al centro
      const ids = centroSelec.tarifasIds;
      const tarifasFiltradas = this.tarifasGlobales.filter(t => ids.includes(t._id || t.id));

      this.entradas = tarifasFiltradas.map(t => ({
        id: t._id || t.id,
        tipo: t.nombre + (t.categoria ? ' (' + t.categoria + ')' : ''),
        precio: t.precio,
        cantidad: 0,
        destacado: t.destacado,
        etiquetaDestacado: t.etiquetaDestacado
      }));
    } else {
      // Si el centro no tiene tarifas específicas, mostramos todas (o podríamos vaciar la lista)
      this.inicializarEntradas();
    }
  }

  aumentar(entrada: any) {
    entrada.cantidad++;
  }

  disminuir(entrada: any) {
    if (entrada.cantidad > 0) {
      entrada.cantidad--;
    }
  }

  get total() {
    return this.entradas.reduce((sum, e) => sum + (e.cantidad * e.precio), 0);
  }

  onContinue() {
    // Buscar el nombre del centro seleccionado
    const centroObj = this.centros.find(c => (c._id || c.id) === this.centro);
    const nombreCentro = centroObj ? centroObj.nombre : this.centro;

    // Save selection to pass to checkout
    const selection = {
      centroId: this.centro,
      centro: nombreCentro,
      fecha: this.fecha,
      hora: this.hora,
      entradas: this.entradas.filter(e => e.cantidad > 0),
      total: this.total
    };
    localStorage.setItem('reserva_en_curso', JSON.stringify(selection));
    this.router.navigate(['/consentimiento']);
  }
}
