import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/fondos',
    pathMatch: 'full'
  },
  {
    path: 'fondos',
    loadComponent: () =>
      import('@features/funds/pages/funds-list/funds-list.component').then(
        (m) => m.FundsListComponent
      )
  },
  {
    path: 'historial',
    loadComponent: () =>
      import('@features/funds/pages/transaction-history/transaction-history.component').then(
        (m) => m.TransactionHistoryComponent
      )
  },
  {
    path: '**',
    redirectTo: '/fondos'
  }
];
