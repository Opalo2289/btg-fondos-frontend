import { Injectable, signal, computed } from '@angular/core';
import {
  Fund,
  Transaction,
  NotificationMethod,
  AVAILABLE_FUNDS
} from '@features/funds/models/fund.model';

@Injectable({
  providedIn: 'root'
})
export class FundsService {
  static readonly INITIAL_BALANCE = 500_000;

  private readonly _balance = signal<number>(FundsService.INITIAL_BALANCE);
  private readonly _transactions = signal<Transaction[]>([]);
  private readonly _subscribedFundIds = signal<number[]>([]);

  readonly balance = this._balance.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly subscribedFundIds = this._subscribedFundIds.asReadonly();

  readonly funds: Fund[] = AVAILABLE_FUNDS;

  readonly subscribedFunds = computed(() =>
    this.funds.filter((f) => this._subscribedFundIds().includes(f.id))
  );

  isSubscribed(fundId: number): boolean {
    return this._subscribedFundIds().includes(fundId);
  }

  canSubscribe(fund: Fund): boolean {
    return !this.isSubscribed(fund.id) && this._balance() >= fund.minimumAmount;
  }

  subscribe(fund: Fund, notificationMethod: NotificationMethod): void {
    if (this._balance() < fund.minimumAmount) {
      throw new Error(
        `Saldo insuficiente. El fondo ${fund.name} requiere un mínimo de COP $${fund.minimumAmount.toLocaleString('es-CO')}.`
      );
    }
    if (this.isSubscribed(fund.id)) {
      throw new Error(`Ya está suscrito al fondo ${fund.name}.`);
    }

    this._balance.update((b) => b - fund.minimumAmount);
    this._subscribedFundIds.update((ids) => [...ids, fund.id]);
    this._transactions.update((t) => [
      {
        id: this._generateId(),
        fundId: fund.id,
        fundName: fund.name,
        type: 'subscription',
        amount: fund.minimumAmount,
        date: new Date(),
        notificationMethod
      },
      ...t
    ]);
  }

  cancel(fund: Fund): void {
    if (!this.isSubscribed(fund.id)) {
      throw new Error(`No está suscrito al fondo ${fund.name}.`);
    }

    this._balance.update((b) => b + fund.minimumAmount);
    this._subscribedFundIds.update((ids) => ids.filter((id) => id !== fund.id));
    this._transactions.update((t) => [
      {
        id: this._generateId(),
        fundId: fund.id,
        fundName: fund.name,
        type: 'cancellation',
        amount: fund.minimumAmount,
        date: new Date()
      },
      ...t
    ]);
  }

  private _generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
