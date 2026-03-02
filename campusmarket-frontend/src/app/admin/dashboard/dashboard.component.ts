import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { HttpClientModule } from '@angular/common/http'; // Para que el servicio funcione si hace falta

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="dashboard-header">
      <h1>Resumen Ejecutivo</h1>
      <p>Bienvenido al resumen de CampusMarket.</p>
    </div>

    <div class="stats-grid" *ngIf="stats">
      <div class="stat-card">
        <h3>Total Usuarios</h3>
        <div class="stat-value">{{ stats.totalUsers }}</div>
      </div>
      
      <div class="stat-card" *ngFor="let role of objectKeys(stats.roleDistribution)">
        <h3>{{ getPlural(role) }}</h3>
        <div class="stat-value">{{ stats.roleDistribution[role] }}</div>
      </div>
    </div>
    
    <div class="loading" *ngIf="!stats && !error">
      Cargando estadísticas...
    </div>
    
    <div class="error" *ngIf="error">
      {{ error }}
    </div>
  `,
  styles: [`
    .dashboard-header {
      margin-bottom: 30px;
    }
    .dashboard-header h1 {
      margin: 0;
      color: #2d3748;
      font-size: 2rem;
    }
    .dashboard-header p {
      color: #718096;
      margin-top: 8px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 20px;
    }
    .stat-card {
      background-color: white;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
      border-left: 5px solid #4299e1;
    }
    .stat-card h3 {
      margin: 0 0 10px 0;
      color: #718096;
      font-size: 1rem;
      font-weight: 600;
    }
    .stat-value {
      font-size: 2.5rem;
      font-weight: 700;
      color: #2d3748;
    }
    .error {
      color: red;
      padding: 20px;
      background: #ffebeb;
      border-radius: 8px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: any = null;
  error: string | null = null;
  objectKeys = Object.keys;

  constructor(private adminService: AdminService) { }

  getPlural(role: string): string {
    const lower = role.toLowerCase();
    if (lower.endsWith('r') || lower.endsWith('n')) {
      return role + 'es';
    }
    if (role === 'ADMIN') return 'ADMINS';
    return role + 's';
  }

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.adminService.getStats().subscribe({
      next: (data: any) => this.stats = data,
      error: (err: any) => {
        console.error('Error loading stats:', err);
        this.error = 'No se pudieron cargar las estadísticas. Verifica tu conexión o rol.';
      }
    });
  }
}
