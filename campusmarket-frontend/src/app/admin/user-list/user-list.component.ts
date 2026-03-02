import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-header" style="animation: fadeIn 0.5s ease-out;">
      <h1>Gestión de Usuarios</h1>
      <p>Administra los compradores y vendedores registrados en la plataforma.</p>
    </div>

    <div class="table-container" style="animation: slideUp 0.5s ease-out;">
      <table class="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre Completo</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Rol</th>
            <th>Fecha Registro</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <!-- SKELETON LOADER -->
        <tbody *ngIf="loading">
          <tr *ngFor="let item of [1,2,3,4,5]">
            <td><div class="skeleton-line" style="width: 30px;"></div></td>
            <td><div class="skeleton-line" style="width: 150px;"></div></td>
            <td><div class="skeleton-line" style="width: 200px;"></div></td>
            <td><div class="skeleton-line" style="width: 100px;"></div></td>
            <td><div class="skeleton-line" style="width: 80px; height: 24px; border-radius: 999px;"></div></td>
            <td><div class="skeleton-line" style="width: 120px;"></div></td>
            <td><div class="skeleton-line" style="width: 100px; height: 32px; border-radius: 4px;"></div></td>
          </tr>
        </tbody>

        <tbody *ngIf="!loading">
          <tr *ngFor="let user of users">
            <td>{{ user.ID_Usuario }}</td>
            <td>{{ user.Nombre }} {{ user.Apellido_Paterno }}</td>
            <td>{{ user.Email }}</td>
            <td>{{ user.Telefono || 'N/A' }}</td>
            <td>
              <span class="role-badge" [ngClass]="user.Rol.toLowerCase()">
                {{ user.Rol }}
              </span>
            </td>
            <td>{{ user.Fecha_Registro | date:'mediumDate' }}</td>
            <td>
              <button class="btn-inspect" [routerLink]="['/admin/users', user.ID_Usuario]">🔍 Inspeccionar</button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div *ngIf="users.length === 0 && !loading" class="no-data">
        No se encontraron usuarios.
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .skeleton-line {
      height: 16px;
      background: #edf2f7;
      border-radius: 4px;
      animation: pulse 1.5s infinite ease-in-out;
    }
    @keyframes pulse {
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      100% { opacity: 0.6; }
    }
    .page-header {
      margin-bottom: 30px;
    }
    .page-header h1 {
      margin: 0;
      color: #2d3748;
    }
    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
      overflow-x: auto;
    }
    .users-table {
      width: 100%;
      border-collapse: collapse;
    }
    .users-table th, .users-table td {
      padding: 15px 20px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }
    .users-table td {
      color: #000000 !important;
      font-weight: 500;
    }
    .users-table th {
      background-color: #f7fafc;
      font-weight: 600;
      color: #4a5568;
    }
    .role-badge {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 600;
      display: inline-block;
    }
    .role-badge.comprador { background-color: #eebfbf; color: #8a1f1f; }
    .role-badge.vendedor { background-color: #c6f6d5; color: #22543d; }
    .role-badge.admin, .role-badge.administrador { background-color: #bee3f8; color: #2b6cb0; }
    
    .no-data, .loading {
      padding: 30px;
      text-align: center;
      color: #718096;
    }
    .btn-inspect {
      background: #ed8936;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: bold;
      transition: background 0.2s;
    }
    .btn-inspect:hover {
      background: #dd6b20;
    }
  `]
})
export class UserListComponent implements OnInit {
  users: any[] = [];
  loading = true;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getUsers().subscribe({
      next: (data: any[]) => {
        // Filtrar para que solo se vean Compradores y Vendedores, ocultando a los Administradores
        this.users = data.filter(u => u.Rol.toUpperCase() !== 'ADMIN' && u.Rol.toUpperCase() !== 'ADMINISTRADOR');
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching users', err);
        this.loading = false;
      }
    });
  }
}
