import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-ratings',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="ratings-header">
      <h2>Calificaciones Globales</h2>
      <p>Supervisa el feedback que los compradores dejan sobre los vendedores y productos.</p>
    </div>

    <div class="loading" *ngIf="loading">Cargando calificaciones...</div>
    <div class="error" *ngIf="error">{{ error }}</div>

    <div class="table-container" *ngIf="!loading && !error">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Producto Evaluado</th>
            <th>Vendedor</th>
            <th>Comprador (Quien Evalúa)</th>
            <th>Estrellas</th>
            <th>Comentario</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let r of ratings">
            <td style="white-space: nowrap;">{{ r.Fecha | date:'shortDate' }}</td>
            <td>
              <strong>{{ r.Producto_Nombre || ('#ID: ' + r.ID_Producto) }}</strong>
            </td>
            <td>
              <strong>{{ r.Vendedor_Nombre }}</strong><br>
              <small>{{ r.Vendedor_Email }}</small>
            </td>
            <td>
              <strong>{{ r.Comprador_Nombre }}</strong><br>
              <small>{{ r.Comprador_Email }}</small>
            </td>
            <td>
              <div class="stars">
                <span *ngFor="let s of [1,2,3,4,5]" [class.filled]="s <= r.Puntuacion">★</span>
              </div>
            </td>
            <td class="comment-cell">{{ r.Comentario || 'Sin comentario' }}</td>
          </tr>
          <tr *ngIf="ratings.length === 0">
            <td colspan="6" style="text-align: center; color: #a0aec0;">No hay calificaciones registradas.</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .ratings-header { margin-bottom: 20px; }
    .ratings-header h2 { margin: 0; color: #2d3748; }
    .ratings-header p { color: #718096; margin-top: 5px; }
    
    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      overflow-x: auto;
    }
    .admin-table { width: 100%; border-collapse: collapse; text-align: left; }
    .admin-table th { background-color: #f7fafc; color: #4a5568; padding: 12px 16px; font-weight: 600; border-bottom: 2px solid #e2e8f0; }
    .admin-table td { padding: 12px 16px; border-bottom: 1px solid #edf2f7; color: #2d3748; }
    .admin-table tr:hover { background-color: #fcfcfc; }
    
    small { color: #a0aec0; }
    .comment-cell { max-width: 300px; font-style: italic; color: #4a5568; }
    
    .stars { color: #e2e8f0; font-size: 1.1rem; }
    .stars .filled { color: #ecc94b; }
    
    .loading, .error { padding: 20px; text-align: center; }
    .error { color: #e53e3e; background: #fff5f5; border-radius: 4px; }
  `]
})
export class RatingsComponent implements OnInit {
  ratings: any[] = [];
  loading = true;
  error: string | null = null;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadRatings();
  }

  loadRatings() {
    this.adminService.getRatings().subscribe({
      next: (data: any[]) => {
        this.ratings = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Error al cargar las calificaciones.';
        this.loading = false;
      }
    });
  }
}
