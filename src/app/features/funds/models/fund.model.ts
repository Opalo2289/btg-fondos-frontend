export type FundCategory = 'FPV' | 'FIC';
export type NotificationMethod = 'email' | 'sms';
export type TransactionType = 'subscription' | 'cancellation';

export interface Fund {
  id: number;
  name: string;
  minimumAmount: number;
  category: FundCategory;
}

export interface Transaction {
  id: string;
  fundId: number;
  fundName: string;
  type: TransactionType;
  amount: number;
  date: Date;
  notificationMethod?: NotificationMethod;
}

export const AVAILABLE_FUNDS: Fund[] = [
  { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minimumAmount: 75_000, category: 'FPV' },
  { id: 2, name: 'FPV_BTG_PACTUAL_ECOPETROL',   minimumAmount: 125_000, category: 'FPV' },
  { id: 3, name: 'DEUDAPRIVADA',                 minimumAmount: 50_000,  category: 'FIC' },
  { id: 4, name: 'FDO-ACCIONES',                 minimumAmount: 250_000, category: 'FIC' },
  { id: 5, name: 'FPV_BTG_PACTUAL_DINAMICA',     minimumAmount: 100_000, category: 'FPV' }
];
