import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { HttpClientModule } from '@angular/common/http';
import { ConfirmationModalComponent } from '../../shared/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-user-profile-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, HttpClientModule, ConfirmationModalComponent],
  template: `
    <div class="header-actions" style="animation: fadeIn 0.5s ease-out;">
      <button class="btn-back" [routerLink]="['/admin/users']">← Volver a Usuarios</button>
    </div>

    <!-- SKELETON PROFILE -->
    <div class="profile-skeleton" *ngIf="loading">
      <div class="skeleton-line" style="height:120px; border-radius:8px; margin-bottom: 30px;"></div>
      <div class="skeleton-line" style="height:300px; border-radius:8px; margin-bottom: 30px;"></div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px;">
         <div class="skeleton-line" style="height:250px; border-radius:8px;"></div>
         <div class="skeleton-line" style="height:250px; border-radius:8px;"></div>
      </div>
    </div>

    <div class="error" *ngIf="error" style="animation: fadeIn 0.3s ease-in;">{{ error }}</div>

    <div class="profile-dashboard" *ngIf="user && !loading && !error" style="animation: slideUp 0.5s ease-out;">
      
      <!-- DETALLES DEL USUARIO -->
      <div class="user-info-card">
        <div class="info-header">
          <img [src]="user.Imagen_URL || '/assets/placeholder.svg'" alt="Perfil" class="profile-pic" onerror="this.onerror=null; this.src='/assets/placeholder.svg'">
          <div>
            <h2 class="user-name">{{ user.Nombre }} {{ user.Apellido_Paterno }}</h2>
            <p class="user-email">{{ user.Email }}</p>
            <span class="role-badge" [ngClass]="user.Rol.toLowerCase()">{{ user.Rol }}</span>
          </div>
        </div>
        
        <div class="info-body">
          <div class="info-item">
            <span class="label">ID:</span>
            <span class="value">#{{ user.ID_Usuario }}</span>
          </div>
          <div class="info-item">
            <span class="label">Teléfono:</span>
            <span class="value">{{ user.Telefono || 'No proporcionado' }}</span>
          </div>
          <div class="info-item">
            <span class="label">Fecha de Registro:</span>
            <span class="value">{{ user.Fecha_Registro | date:'longDate' }}</span>
          </div>
        </div>
      </div>

      <!-- HISTORIAL DE COMPRAS (Comprador) -->
      <div class="orders-section" *ngIf="user.Rol.toLowerCase() === 'comprador' || user.Rol.toLowerCase() === 'administrador'">
        <h3>Historial de Compras ({{ purchases.length }})</h3>
        
        <div class="table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Fecha</th>
                <th>Vendedor</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Pago</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of purchases">
                <td>#{{ p.ID_Pedido }}</td>
                <td>{{ p.Fecha_Creacion | date:'shortDate' }}</td>
                <td>{{ p.Vendedor_Nombre }}</td>
                <td>\${{ p.Precio_Total }}</td>
                <td>
                  <span class="status-badge" [class.status-pending]="p.Estado_Pedido !== 'Completado'">{{ p.Estado_Pedido }}</span>
                </td>
                <td>{{ p.Metodo_Pago }}</td>
              </tr>
              <tr *ngIf="purchases.length === 0">
                <td colspan="6" class="no-data">El usuario no ha realizado ninguna compra.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- HISTORIAL DE VENTAS Y PRODUCTOS (Vendedor) -->
      <div class="seller-section" *ngIf="user.Rol.toLowerCase() === 'vendedor' || user.Rol.toLowerCase() === 'administrador'">
        
        <h3>Historial de Ventas Confirmadas ({{ sales.length }})</h3>
        <div class="table-container" style="margin-bottom: 30px;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Fecha</th>
                <th>Comprador</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of sales">
                <td>#{{ s.ID_Pedido }}</td>
                <td>{{ s.Fecha_Creacion | date:'shortDate' }}</td>
                <td>{{ s.Comprador_Nombre }}</td>
                <td>\${{ s.Precio_Total }}</td>
                <td>
                  <span class="status-badge" [class.status-pending]="s.Estado_Pedido !== 'Completado'">{{ s.Estado_Pedido }}</span>
                </td>
              </tr>
              <tr *ngIf="sales.length === 0">
                <td colspan="5" class="no-data">El usuario no ha realizado ninguna venta.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Catálogo de Productos Públicados ({{ products.length }})</h3>
        <div class="products-grid">
          <div class="product-card" *ngFor="let p of products">
            <button class="btn-delete-product" (click)="deleteProduct(p.ID_Producto)" title="Eliminar Producto">🗑️</button>
            <img [src]="p.Imagen_URL ? (p.Imagen_URL.startsWith('http') ? p.Imagen_URL : 'http://localhost:3000/uploads/' + p.Imagen_URL) : '/assets/placeholder.svg'" onerror="this.onerror=null; this.src='/assets/placeholder.svg'">
            <div class="p-details">
              <h4>{{ p.Nombre }}</h4>
              <p class="price">\${{ p.Precio }}</p>
              <div class="stock-info" [class.low-stock]="p.Stock <= 0">
                Unidades: {{ p.Stock }}
              </div>
            </div>
          </div>
          <div *ngIf="products.length === 0" class="no-products">
            Este vendedor no tiene productos publicados actualmente.
          </div>
        </div>
      </div>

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

    .skeleton-line { background: #edf2f7; border-radius: 4px; animation: pulse 1.5s infinite ease-in-out; }
    @keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }
    .header-actions { margin-bottom: 20px; }
    .btn-back { background: transparent; border: none; color: #4a5568; cursor: pointer; font-size: 1rem; font-weight: bold; }
    .btn-back:hover { color: #2d3748; text-decoration: underline; }
    
    .error { padding: 30px; text-align: center; }
    .error { color: #e53e3e; background: #fff5f5; border-radius: 8px; }

    .user-info-card { background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 30px; }
    .info-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #edf2f7; }
    .profile-pic { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; background: #edf2f7; }
    .user-name { margin: 0 0 4px 0; color: #2d3748; font-size: 1.5rem; }
    .user-email { margin: 0 0 10px 0; color: #718096; }
    
    .role-badge { padding: 4px 12px; border-radius: 999px; font-size: 0.85rem; font-weight: bold; display: inline-block; }
    .role-badge.comprador { background-color: #eebfbf; color: #8a1f1f; }
    .role-badge.vendedor { background-color: #c6f6d5; color: #22543d; }
    .role-badge.admin, .role-badge.administrador { background-color: #bee3f8; color: #2b6cb0; }
    
    .info-body { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
    .info-item { display: flex; flex-direction: column; }
    .info-item .label { color: #a0aec0; font-size: 0.85rem; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; }
    .info-item .value { color: #2d3748; font-weight: 500; }

    .products-section h3, .orders-section h3, .seller-section h3 { color: #2d3748; margin-bottom: 20px; }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
    .product-card { background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05); border: 1px solid #edf2f7; position: relative; }
    .btn-delete-product { position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,0.9); border: 1px solid #fc8181; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; z-index: 10; font-size: 1.1rem; }
    .btn-delete-product:hover { background: #fee2e2; border-color: #e53e3e; transform: scale(1.1); }
    .product-card img { width: 100%; height: 150px; object-fit: cover; }
    .p-details { padding: 15px; }
    .p-details h4 { margin: 0 0 8px 0; font-size: 1.1rem; color: #2d3748; }
    .price { font-weight: bold; color: #48bb78; margin: 0 0 8px 0; }
    .stock-info { font-size: 0.9rem; color: #718096; }
    .low-stock { color: #e53e3e; font-weight: bold; }
    .no-products, .no-data { padding: 40px; text-align: center; color: #a0aec0; background: white; border-radius: 8px; border: 1px dashed #cbd5e0; }
    
    .table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); overflow-x: auto; }
    .admin-table { width: 100%; border-collapse: collapse; text-align: left; }
    .admin-table th { background-color: #f7fafc; color: #4a5568; padding: 12px 16px; font-weight: 600; border-bottom: 2px solid #e2e8f0; }
    .admin-table td { padding: 12px 16px; border-bottom: 1px solid #edf2f7; color: #2d3748; }
    .admin-table tr:hover { background-color: #fcfcfc; }
    .status-badge { background: #48bb78; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold; }
    .status-pending { background: #ed8936; }
  `]
})
export class UserProfileAdminComponent implements OnInit {
  user: any = null;
  products: any[] = [];
  purchases: any[] = [];
  sales: any[] = [];
  loading = true;
  error: string | null = null;
  userId: number = 0;

  // Modal State
  isModalOpen = false;
  modalTitle = '';
  modalMessage = '';
  modalConfirmText = '';
  modalIntent: 'danger' | 'warning' | 'info' = 'danger';
  pendingAction: (() => void) | null = null;

  constructor(
    private route: ActivatedRoute,
    private adminService: AdminService,
    private router: Router
  ) { }

  ngOnInit() {
    this.route.params.subscribe((params: any) => {
      this.userId = +params['id'];
      if (this.userId) {
        this.loadUserData();
      } else {
        this.error = 'ID de usuario inválido';
        this.loading = false;
      }
    });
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

  loadUserData() {
    this.loading = true;
    this.adminService.getUserDetails(this.userId).subscribe({
      next: (data: any) => {
        this.user = data;
        const role = this.user.Rol.toLowerCase();

        if (role === 'vendedor') {
          this.loadUserProducts();
          this.loadUserSales();
        } else if (role === 'comprador') {
          this.loadUserPurchases();
        } else {
          // Si es admin igual le cargamos las listas por si las dudas
          this.loadUserProducts();
          this.loadUserPurchases();
          this.loadUserSales();
        }
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Error al cargar perfil del usuario.';
        this.loading = false;
      }
    });
  }

  loadUserProducts() {
    this.adminService.getUserProducts(this.userId).subscribe({
      next: (prods: any[]) => {
        this.products = prods;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching products', err);
        this.loading = false;
      }
    });
  }

  loadUserPurchases() {
    this.adminService.getUserPurchases(this.userId).subscribe({
      next: (data: any[]) => {
        this.purchases = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching purchases', err);
        this.loading = false;
      }
    });
  }

  loadUserSales() {
    this.adminService.getUserSales(this.userId).subscribe({
      next: (data: any[]) => {
        this.sales = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching sales', err);
        this.loading = false;
      }
    });
  }

  deleteProduct(productId: number) {
    this.openModal(
      'Eliminar Producto',
      '¡ADVERTENCIA! ¿Estás seguro de que quieres eliminar este producto permanentemente de la tienda? Esta acción no se puede deshacer.',
      'Eliminar Producto',
      'danger',
      () => {
        this.adminService.deleteProduct(productId).subscribe({
          next: () => {
            setTimeout(() => {
              alert('Producto eliminado exitosamente.');
              this.loadUserProducts();
            }, 500);
          },
          error: (err) => {
            console.error(err);
            alert('Hubo un error al intentar eliminar el producto.');
          }
        });
      }
    );
  }
}
