import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Fund } from '@features/funds/models/fund.model';

export interface SubscribeModalResult {
  notificationMethod: 'email' | 'sms';
}

@Component({
  selector: 'app-subscribe-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subscribe-modal.component.html',
  styleUrl: './subscribe-modal.component.scss'
})
export class SubscribeModalComponent {
  @Input() isOpen = false;
  @Input() fund: Fund | null = null;

  @Output() confirm = new EventEmitter<SubscribeModalResult>();
  @Output() cancel = new EventEmitter<void>();

  notificationMethod: 'email' | 'sms' = 'email';

  formatAmount(amount: number): string {
    return `COP $${amount.toLocaleString('es-CO')}`;
  }

  onConfirm(): void {
    this.confirm.emit({ notificationMethod: this.notificationMethod });
    this.notificationMethod = 'email';
  }

  onCancel(): void {
    this.notificationMethod = 'email';
    this.cancel.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.onCancel();
    }
  }
}
