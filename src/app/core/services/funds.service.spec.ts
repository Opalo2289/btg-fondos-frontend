import { TestBed } from '@angular/core/testing';
import { FundsService } from './funds.service';
import { AVAILABLE_FUNDS } from '@features/funds/models/fund.model';

describe('FundsService', () => {
  let service: FundsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FundsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should start with COP $500.000 balance', () => {
      expect(service.balance()).toBe(500_000);
    });

    it('should start with no subscribed funds', () => {
      expect(service.subscribedFundIds()).toEqual([]);
    });

    it('should start with no transactions', () => {
      expect(service.transactions()).toEqual([]);
    });

    it('should expose 5 available funds', () => {
      expect(service.funds.length).toBe(5);
    });

    it('should match the funds defined in AVAILABLE_FUNDS', () => {
      expect(service.funds).toEqual(AVAILABLE_FUNDS);
    });
  });

  describe('isSubscribed()', () => {
    it('should return false when not subscribed to a fund', () => {
      expect(service.isSubscribed(1)).toBe(false);
    });

    it('should return true after subscribing to a fund', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      expect(service.isSubscribed(fund.id)).toBe(true);
    });
  });

  describe('canSubscribe()', () => {
    it('should return true when balance is sufficient and not subscribed', () => {
      const fund = service.funds[2]; // DEUDAPRIVADA $50.000
      expect(service.canSubscribe(fund)).toBe(true);
    });

    it('should return false when already subscribed', () => {
      const fund = service.funds[2];
      service.subscribe(fund, 'email');
      expect(service.canSubscribe(fund)).toBe(false);
    });

    it('should return false when balance is insufficient', () => {
      // Subscribe to most expensive funds first to drain balance
      service.subscribe(service.funds[3], 'email'); // FDO-ACCIONES $250.000
      service.subscribe(service.funds[1], 'email'); // ECOPETROL $125.000
      // Balance: 500.000 - 250.000 - 125.000 = 125.000
      // Try RECAUDADORA $75.000 — can still subscribe
      service.subscribe(service.funds[0], 'sms'); // RECAUDADORA $75.000
      // Balance: 125.000 - 75.000 = 50.000
      // DINAMICA requires $100.000, balance is $50.000
      const expensiveFund = service.funds[4]; // DINAMICA $100.000
      expect(service.canSubscribe(expensiveFund)).toBe(false);
    });
  });

  describe('subscribe()', () => {
    it('should deduct the fund minimum amount from balance', () => {
      const fund = service.funds[0]; // RECAUDADORA $75.000
      service.subscribe(fund, 'email');
      expect(service.balance()).toBe(500_000 - 75_000);
    });

    it('should add fund id to subscribedFundIds', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      expect(service.subscribedFundIds()).toContain(fund.id);
    });

    it('should record a subscription transaction', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'sms');
      const transactions = service.transactions();
      expect(transactions.length).toBe(1);
      expect(transactions[0].type).toBe('subscription');
      expect(transactions[0].fundId).toBe(fund.id);
      expect(transactions[0].fundName).toBe(fund.name);
      expect(transactions[0].amount).toBe(fund.minimumAmount);
      expect(transactions[0].notificationMethod).toBe('sms');
    });

    it('should throw when balance is insufficient', () => {
      const expensiveFund = { id: 99, name: 'TEST', minimumAmount: 1_000_000, category: 'FIC' as const };
      expect(() => service.subscribe(expensiveFund, 'email')).toThrow();
    });

    it('should throw when already subscribed', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      expect(() => service.subscribe(fund, 'email')).toThrow();
    });

    it('should add newest transaction at the beginning of the list', () => {
      service.subscribe(service.funds[0], 'email');
      service.subscribe(service.funds[2], 'sms');
      expect(service.transactions()[0].fundId).toBe(service.funds[2].id);
    });
  });

  describe('cancel()', () => {
    it('should restore the fund minimum amount to balance', () => {
      const fund = service.funds[0]; // RECAUDADORA $75.000
      service.subscribe(fund, 'email');
      service.cancel(fund);
      expect(service.balance()).toBe(500_000);
    });

    it('should remove fund id from subscribedFundIds', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      service.cancel(fund);
      expect(service.subscribedFundIds()).not.toContain(fund.id);
    });

    it('should record a cancellation transaction', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      service.cancel(fund);
      const transactions = service.transactions();
      const cancellation = transactions.find((t) => t.type === 'cancellation');
      expect(cancellation).toBeDefined();
      expect(cancellation?.fundId).toBe(fund.id);
      expect(cancellation?.amount).toBe(fund.minimumAmount);
    });

    it('should throw when not subscribed to the fund', () => {
      const fund = service.funds[0];
      expect(() => service.cancel(fund)).toThrow();
    });
  });

  describe('subscribedFunds computed', () => {
    it('should return empty array when no funds are subscribed', () => {
      expect(service.subscribedFunds()).toEqual([]);
    });

    it('should return the subscribed fund objects', () => {
      const fund = service.funds[0];
      service.subscribe(fund, 'email');
      expect(service.subscribedFunds()).toContainEqual(fund);
    });
  });
});
