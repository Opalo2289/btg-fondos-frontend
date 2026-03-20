import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FundsService } from '@core/services/funds.service';
import { Transaction } from '@features/funds/models/fund.model';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './transaction-history.component.html',
  styleUrl: './transaction-history.component.scss'
})
export class TransactionHistoryComponent {
  private readonly fundsService = inject(FundsService);

  readonly transactions = this.fundsService.transactions;

  readonly subscriptionsCount = computed(() =>
    this.transactions().filter((t) => t.type === 'subscription').length
  );

  readonly cancellationsCount = computed(() =>
    this.transactions().filter((t) => t.type === 'cancellation').length
  );

  readonly totalInvested = computed(() =>
    this.transactions()
      .filter((t) => t.type === 'subscription')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  formatAmount(amount: number): string {
    return `COP $${amount.toLocaleString('es-CO')}`;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  trackByTransaction(_index: number, transaction: Transaction): string {
    return transaction.id;
  }
}
