import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SubscribeModalComponent } from './subscribe-modal.component';
import { Fund } from '@features/funds/models/fund.model';

const mockFund: Fund = {
  id: 1,
  name: 'FPV_BTG_PACTUAL_RECAUDADORA',
  minimumAmount: 75_000,
  category: 'FPV'
};

describe('SubscribeModalComponent', () => {
  let component: SubscribeModalComponent;
  let fixture: ComponentFixture<SubscribeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscribeModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SubscribeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render when isOpen is false', () => {
    component.isOpen = false;
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.modal-overlay'))).toBeNull();
  });

  it('should render when isOpen is true and fund is provided', () => {
    component.isOpen = true;
    component.fund = mockFund;
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.modal-overlay'))).not.toBeNull();
  });

  it('should display fund name', () => {
    component.isOpen = true;
    component.fund = mockFund;
    fixture.detectChanges();
    const name = fixture.debugElement.query(By.css('.fund-info__name'));
    expect(name.nativeElement.textContent).toContain('FPV_BTG_PACTUAL_RECAUDADORA');
  });

  it('should display formatted fund amount', () => {
    component.isOpen = true;
    component.fund = mockFund;
    fixture.detectChanges();
    const amount = fixture.debugElement.query(By.css('.fund-info__amount'));
    expect(amount.nativeElement.textContent).toContain('75');
  });

  it('should default notification method to email', () => {
    expect(component.notificationMethod).toBe('email');
  });

  it('should emit confirm with selected notification method', () => {
    const confirmSpy = jest.spyOn(component.confirm, 'emit');
    component.isOpen = true;
    component.fund = mockFund;
    component.notificationMethod = 'sms';
    fixture.detectChanges();

    component.onConfirm();

    expect(confirmSpy).toHaveBeenCalledWith({ notificationMethod: 'sms' });
  });

  it('should reset notification method to email after confirm', () => {
    component.notificationMethod = 'sms';
    component.onConfirm();
    expect(component.notificationMethod).toBe('email');
  });

  it('should emit cancel and reset state', () => {
    const cancelSpy = jest.spyOn(component.cancel, 'emit');
    component.notificationMethod = 'sms';

    component.onCancel();

    expect(cancelSpy).toHaveBeenCalled();
    expect(component.notificationMethod).toBe('email');
  });

  it('should format amount correctly', () => {
    const formatted = component.formatAmount(75_000);
    expect(formatted).toBe('COP $75.000');
  });
});
