import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { HttpClientModule } from '@angular/common/http';
import { ConfirmationModalComponent } from '../../shared/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, HttpClientModule, ConfirmationModalComponent],
  template: `
    <div class="reports-header" style="animation: fadeIn 0.5s ease-out;">
      <h2>Gestión de Reportes</h2>
      <p>Revisa las quejas y reportes generados entre usuarios.</p>
    </div>

    <div class="error" *ngIf="error" style="animation: fadeIn 0.3s ease-in;">{{ error }}</div>

    <div class="table-container" *ngIf="!error" style="animation: slideUp 0.5s ease-out;">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Emisor (Denunciante)</th>
            <th>Receptor (Denunciado)</th>
            <th>Motivo</th>
            <th>Detalles</th>
            <th>Estado</th> <!-- Puede ser Pendiente, Resuelto, etc -->
            <th>Acciones (Denunciado)</th>
          </tr>
        </thead>
        
        <!-- SKELETON LOADER -->
        <tbody *ngIf="loading">
          <tr *ngFor="let item of [1,2,3,4,5]">
            <td><div class="skeleton-line" style="width: 30px;"></div></td>
            <td><div class="skeleton-line" style="width: 80px;"></div></td>
            <td><div class="skeleton-line" style="width: 120px; margin-bottom: 5px;"></div><div class="skeleton-line" style="width: 150px;"></div></td>
            <td><div class="skeleton-line" style="width: 120px; margin-bottom: 5px;"></div><div class="skeleton-line" style="width: 150px;"></div></td>
            <td><div class="skeleton-line" style="width: 100px;"></div></td>
            <td><div class="skeleton-line" style="width: 200px;"></div></td>
            <td><div class="skeleton-line" style="width: 80px; height: 24px; border-radius: 4px;"></div></td>
            <td>
              <div class="skeleton-line" style="width: 100px; height: 28px; margin-bottom: 8px;"></div>
              <div class="skeleton-line" style="width: 100px; height: 28px;"></div>
            </td>
          </tr>
        </tbody>

        <tbody *ngIf="!loading">
          <tr *ngFor="let report of reports" [class.processing]="processingId === report.ID_Receptor || processingId === 'status_'+report.ID_Reporte">
            <td>#{{ report.ID_Reporte }}</td>
            <td>{{ report.Fecha_Creacion | date:'shortDate' }}</td>
            <td>
              <strong>{{ report.Emisor_Nombre }}</strong><br>
              <small>{{ report.Emisor_Email }}</small>
            </td>
            <td>
              <strong>{{ report.Receptor_Nombre }}</strong><br>
              <small>{{ report.Receptor_Email }}</small>
            </td>
            <td>{{ report.Motivo }}</td>
            <td style="max-width: 250px;">{{ report.Detalles }}</td>
            <td>
              <span class="status-badge" [ngClass]="{
                 'status-pending': report.Estado === 'Pendiente',
                 'status-review': report.Estado === 'En Revision',
                 'status-resolved': report.Estado === 'Resuelto',
                 'status-dismissed': report.Estado === 'Rechazado'
               }">
                {{ report.Estado || 'Pendiente' }}
              </span>
              
              <div class="status-actions" *ngIf="processingId !== 'status_'+report.ID_Reporte">
                <button class="btn-status review" *ngIf="report.Estado === 'Pendiente'" (click)="changeStatus(report.ID_Reporte, 'En Revision')" title="Marcar en Revisión">🔍</button>
                <button class="btn-status resolve" *ngIf="report.Estado !== 'Resuelto' && report.Estado !== 'Rechazado'" (click)="changeStatus(report.ID_Reporte, 'Resuelto')" title="Resolver">✅</button>
                <button class="btn-status dismiss" *ngIf="report.Estado !== 'Resuelto' && report.Estado !== 'Rechazado'" (click)="changeStatus(report.ID_Reporte, 'Rechazado')" title="Rechazar">❌</button>
              </div>
              <span *ngIf="processingId === 'status_'+report.ID_Reporte" style="font-size: 0.8rem; color: #718096;">Guardando...</span>
            </td>
            <td>
               <div class="action-buttons">
                 <button class="btn-suspend" (click)="suspendUser(report.ID_Receptor)" [disabled]="processingId === report.ID_Receptor">
                   {{ processingId === report.ID_Receptor ? '...' : 'Suspender 3 Días' }}
                 </button>
                 <button class="btn-delete" (click)="deleteUser(report.ID_Receptor)" [disabled]="processingId === report.ID_Receptor">
                   {{ processingId === report.ID_Receptor ? '...' : 'Eliminar' }}
                 </button>
               </div>
            </td>
          </tr>
          <tr *ngIf="reports.length === 0">
            <td colspan="8" style="text-align: center; color: #a0aec0;">No hay reportes registrados.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <app-confirmation-modal
      [isOpen]="isModalOpen"
      [title]="modalTitle"
      [message]="modalMessage"
      [confirmText]="modalConfirmText"
      [cancelText]="'Cancelar'"
      [intent]="modalIntent"
      (confirmed)="onModalConfirm()"
      (cancelled)="closeModal()">
    </app-confirmation-modal>
  `,
  styles: [`
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    
    .reports-header { margin-bottom: 20px; }
    .reports-header h2 { margin: 0; color: #2d3748; }
    .reports-header p { color: #718096; margin-top: 5px; }
    
    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      overflow-x: auto;
    }
    .admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .admin-table th {
      background-color: #f7fafc;
      color: #4a5568;
      padding: 12px 16px;
      font-weight: 600;
      border-bottom: 2px solid #e2e8f0;
    }
    .admin-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #edf2f7;
      color: #2d3748;
    }
    .admin-table tr:hover {
      background-color: #fcfcfc;
    }
    small { color: #a0aec0; }
    .status-badge {
      background: #4a5568; color: white;
      padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold; display: inline-block; margin-bottom: 6px;
    }
    .status-pending { background: #ed8936; } /* Naranja */
    .status-review { background: #ecc94b; color: #744210; } /* Amarillo */
    .status-resolved { background: #48bb78; } /* Verde */
    .status-dismissed { background: #a0aec0; } /* Gris */
    
    .status-actions { display: flex; gap: 4px; }
    .btn-status { background: transparent; border: 1px solid #e2e8f0; border-radius: 4px; cursor: pointer; padding: 2px 6px; font-size: 0.9rem; transition: background 0.2s; }
    .btn-status.review:hover { background: #fefcbf; border-color: #ecc94b; }
    .btn-status.resolve:hover { background: #c6f6d5; border-color: #48bb78; }
    .btn-status.dismiss:hover { background: #edf2f7; border-color: #a0aec0; }

    .loading, .error { padding: 20px; text-align: center; }
    .error { color: #e53e3e; background: #fff5f5; border-radius: 4px; }
    
    .action-buttons { display: flex; gap: 8px; flex-direction: column; }
    .action-buttons button { padding: 6px 10px; border: none; border-radius: 4px; font-size: 0.8rem; cursor: pointer; color: white; font-weight: bold; transition: opacity 0.2s;}
    .action-buttons button:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-suspend { background-color: #d69e2e; }
    .btn-suspend:hover:not(:disabled) { background-color: #b7791f; }
    .btn-delete { background-color: #e53e3e; }
    .btn-delete:hover:not(:disabled) { background-color: #c53030; }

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
    
    tr.processing {
       opacity: 0.5;
       pointer-events: none;
       transition: opacity 0.3s ease;
    }
  `]
})
export class ReportsComponent implements OnInit {
  reports: any[] = [];
  loading = true;
  error: string | null = null;
  processingId: number | string | null = null;

  // Modal State
  isModalOpen = false;
  modalTitle = '';
  modalMessage = '';
  modalConfirmText = '';
  modalIntent: 'danger' | 'warning' | 'info' = 'danger';
  pendingAction: (() => void) | null = null;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadReports();
  }

  openModal(title: string, message: string, confirmText: string, intent: 'danger' | 'warning' | 'info', action: () => void) {
    this.modalTitle = title;
    this.modalMessage = message;
    this.modalConfirmText = confirmText;
    this.modalIntent = intent;
    this.pendingAction = action;
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.pendingAction = null;
  }

  onModalConfirm() {
    if (this.pendingAction) {
      this.pendingAction();
    }
    this.closeModal();
  }

  loadReports() {
    this.loading = true;
    this.adminService.getReports().subscribe({
      next: (data: any[]) => {
        this.reports = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Error al cargar los reportes.';
        this.loading = false;
      }
    });
  }

  suspendUser(id: number) {
    this.openModal(
      'Suspender Usuario',
      '¿Estás seguro de que deseas suspender esta cuenta por 3 días? Se enviará un aviso oficial.',
      'Suspender',
      'warning',
      () => {
        this.processingId = id;
        this.adminService.suspendUser(id).subscribe({
          next: () => {
            // Simulated timeout to show processing animation
            setTimeout(() => {
              alert('Usuario suspendido exitosamente por 3 días.');
              this.processingId = null;
            }, 500);
          },
          error: (err) => {
            console.error(err);
            alert('Error al intentar suspender al usuario.');
            this.processingId = null;
          }
        });
      }
    );
  }

  deleteUser(id: number) {
    this.openModal(
      'Eliminar Usuario',
      '¡ADVERTENCIA! ¿Estás absolutamente seguro de querer eliminar permanentemente a este usuario del sistema?',
      'Eliminar',
      'danger',
      () => {
        this.processingId = id;
        this.adminService.deleteUser(id).subscribe({
          next: () => {
            setTimeout(() => {
              alert('Usuario eliminado del sistema.');
              this.processingId = null;
            }, 500);
          },
          error: (err) => {
            console.error(err);
            alert('Error al intentar eliminar al usuario.');
            this.processingId = null;
          }
        });
      }
    );
  }

  changeStatus(reportId: number, status: string) {
    this.processingId = 'status_' + reportId;
    this.adminService.updateReportStatus(reportId, status).subscribe({
      next: () => {
        // Actualizar localmente para no hacer relocal de todo
        const rep = this.reports.find(r => r.ID_Reporte === reportId);
        if (rep) rep.Estado = status;
        this.processingId = null;
      },
      error: (err) => {
        console.error(err);
        alert('Error al actualizar el estado del reporte.');
        this.processingId = null;
      }
    });
  }
}
