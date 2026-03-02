import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-container">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>Panel Admin</h2>
          <p>CampusMarket</p>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin/dashboard" routerLinkActive="active">📊 Resumen</a>
          <a routerLink="/admin/users" routerLinkActive="active">👥 Usuarios</a>
          <a routerLink="/admin/reports" routerLinkActive="active">🚨 Reportes</a>
          <a routerLink="/admin/ratings" routerLinkActive="active">⭐ Calificaciones</a>
          <a routerLink="/home">🏠 Volver a la Tienda</a>
          <button (click)="logout()" class="logout-btn">Cerrar Sesión</button>
        </nav>
      </aside>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .admin-container {
      display: flex;
      min-height: 100vh;
      background-color: #f4f7fa;
    }
    .sidebar {
      width: 260px;
      background-color: #1a202c;
      color: white;
      display: flex;
      flex-direction: column;
    }
    .sidebar-header {
      padding: 24px;
      background-color: #2d3748;
      text-align: center;
    }
    .sidebar-header h2 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
    }
    .sidebar-header p {
      margin: 4px 0 0;
      color: #cbd5e0;
      font-size: 0.9rem;
    }
    .sidebar-nav {
      padding: 20px 0;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .sidebar-nav a {
      padding: 15px 24px;
      color: #cbd5e0;
      text-decoration: none;
      transition: all 0.3s;
      border-left: 4px solid transparent;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .sidebar-nav a:hover, .sidebar-nav a.active {
      background-color: #2d3748;
      color: white;
      border-left-color: #4299e1;
    }
    .logout-btn {
      margin: auto 24px 24px;
      padding: 12px;
      background-color: #e53e3e;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
      transition: background-color 0.3s;
    }
    .logout-btn:hover {
      background-color: #c53030;
    }
    .main-content {
      flex: 1;
      padding: 30px;
      overflow-y: auto;
    }
  `]
})
export class AdminLayoutComponent {
  constructor(private authService: AuthService, private router: Router) { }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
