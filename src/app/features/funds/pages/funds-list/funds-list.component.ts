import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FundsService } from '@core/services/funds.service';
import { Fund } from '@features/funds/models/fund.model';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SubscribeModalComponent, SubscribeModalResult } from '@shared/components/subscribe-modal/subscribe-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-funds-list',
  standalone: true,
  imports: [CommonModule, ConfirmModalComponent, SubscribeModalComponent, SkeletonLoaderComponent],
  templateUrl: './funds-list.component.html',
  styleUrl: './funds-list.component.scss'
})
export class FundsListComponent {
  private readonly fundsService = inject(FundsService);

  readonly funds = this.fundsService.funds;
  readonly balance = this.fundsService.balance;
  readonly subscribedFundIds = this.fundsService.subscribedFundIds;

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  selectedFundForSubscribe = signal<Fund | null>(null);
  selectedFundForCancel = signal<Fund | null>(null);

  isSubscribed(fundId: number): boolean {
    return this.fundsService.isSubscribed(fundId);
  }

  canSubscribe(fund: Fund): boolean {
    return this.fundsService.canSubscribe(fund);
  }

  formatAmount(amount: number): string {
    return `COP $${amount.toLocaleString('es-CO')}`;
  }

  openSubscribeModal(fund: Fund): void {
    this.clearMessages();
    if (this.balance() < fund.minimumAmount) {
      this.errorMessage.set(
        `No tiene saldo suficiente para suscribirse al fondo "${fund.name}". ` +
        `Requiere ${this.formatAmount(fund.minimumAmount)} y su saldo actual es ${this.formatAmount(this.balance())}.`
      );
      return;
    }
    this.selectedFundForSubscribe.set(fund);
  }

  openCancelModal(fund: Fund): void {
    this.clearMessages();
    this.selectedFundForCancel.set(fund);
  }

  confirmSubscription(result: SubscribeModalResult): void {
    const fund = this.selectedFundForSubscribe();
    if (!fund) return;

    try {
      this.fundsService.subscribe(fund, result.notificationMethod);
      this.successMessage.set(
        `Te has suscrito exitosamente a "${fund.name}". ` +
        `Recibirás notificaciones por ${result.notificationMethod === 'email' ? 'correo electrónico' : 'SMS'}.`
      );
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Error al suscribirse al fondo.');
    } finally {
      this.selectedFundForSubscribe.set(null);
    }
  }

  confirmCancel(): void {
    const fund = this.selectedFundForCancel();
    if (!fund) return;

    try {
      this.fundsService.cancel(fund);
      this.successMessage.set(
        `Has cancelado tu participación en "${fund.name}". ` +
        `Se han reintegrado ${this.formatAmount(fund.minimumAmount)} a tu saldo.`
      );
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Error al cancelar la suscripción.');
    } finally {
      this.selectedFundForCancel.set(null);
    }
  }

  closeSubscribeModal(): void {
    this.selectedFundForSubscribe.set(null);
  }

  closeCancelModal(): void {
    this.selectedFundForCancel.set(null);
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }

  dismissSuccess(): void {
    this.successMessage.set(null);
  }

  private clearMessages(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }
}
