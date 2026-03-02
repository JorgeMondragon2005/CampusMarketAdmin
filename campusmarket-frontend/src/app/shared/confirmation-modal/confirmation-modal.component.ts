import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirmation-modal',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="modal-overlay" [class.show]="isOpen" (click)="cancel()">
      <div class="modal-container" [class.show-modal]="isOpen" (click)="$event.stopPropagation()">
        
        <div class="modal-header">
          <div class="icon-container" [ngClass]="intent">
            <span *ngIf="intent === 'danger'">⚠️</span>
            <span *ngIf="intent === 'warning'">⚡</span>
            <span *ngIf="intent === 'info'">ℹ️</span>
          </div>
          <h3>{{ title }}</h3>
        </div>
        
        <div class="modal-body">
          <p>{{ message }}</p>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" (click)="cancel()">{{ cancelText }}</button>
          <button class="btn-confirm" [ngClass]="intent" (click)="confirm()">{{ confirmText }}</button>
        </div>

      </div>
    </div>
  `,
    styles: [`
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .modal-overlay.show {
      opacity: 1;
      visibility: visible;
    }

    .modal-container {
      background: white;
      border-radius: 12px;
      width: 90%;
      max-width: 420px;
      padding: 24px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      transform: translateY(30px) scale(0.95);
      opacity: 0;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .modal-container.show-modal {
      transform: translateY(0) scale(1);
      opacity: 1;
    }

    .modal-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 16px;
    }

    .icon-container {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      margin-bottom: 16px;
    }
    .icon-container.danger { background-color: #fee2e2; color: #dc2626; box-shadow: 0 0 0 6px #fef2f2; }
    .icon-container.warning { background-color: #fef3c7; color: #d97706; box-shadow: 0 0 0 6px #fffbeb; }
    .icon-container.info { background-color: #dbeafe; color: #2563eb; box-shadow: 0 0 0 6px #eff6ff; }

    .modal-header h3 {
      margin: 0;
      color: #111827;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .modal-body {
      text-align: center;
      color: #4b5563;
      margin-bottom: 24px;
      line-height: 1.5;
      font-size: 0.95rem;
    }

    .modal-footer {
      display: flex;
      gap: 12px;
      justify-content: stretch;
    }

    .modal-footer button {
      flex: 1;
      padding: 10px 16px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }

    .btn-cancel {
      background-color: white;
      color: #374151;
      border: 1px solid #d1d5db !important;
    }
    .btn-cancel:hover { background-color: #f3f4f6; }

    .btn-confirm.danger { background-color: #dc2626; color: white; }
    .btn-confirm.danger:hover { background-color: #b91c1c; }
    
    .btn-confirm.warning { background-color: #f59e0b; color: white; }
    .btn-confirm.warning:hover { background-color: #d97706; }

    .btn-confirm.info { background-color: #2563eb; color: white; }
    .btn-confirm.info:hover { background-color: #1d4ed8; }
  `]
})
export class ConfirmationModalComponent {
    @Input() isOpen: boolean = false;
    @Input() title: string = '¿Confirmar acción?';
    @Input() message: string = 'Esta acción no se puede deshacer.';
    @Input() confirmText: string = 'Confirmar';
    @Input() cancelText: string = 'Cancelar';
    @Input() intent: 'danger' | 'warning' | 'info' = 'danger';

    @Output() confirmed = new EventEmitter<void>();
    @Output() cancelled = new EventEmitter<void>();

    confirm() {
        this.confirmed.emit();
    }

    cancel() {
        this.cancelled.emit();
    }
}
