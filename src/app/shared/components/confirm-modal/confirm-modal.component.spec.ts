import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;
  let fixture: ComponentFixture<ConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render when isOpen is false', () => {
    component.isOpen = false;
    fixture.detectChanges();
    const overlay = fixture.debugElement.query(By.css('.modal-overlay'));
    expect(overlay).toBeNull();
  });

  it('should render when isOpen is true', () => {
    component.isOpen = true;
    component.message = 'Test message';
    fixture.detectChanges();
    const overlay = fixture.debugElement.query(By.css('.modal-overlay'));
    expect(overlay).not.toBeNull();
  });

  it('should display the message', () => {
    component.isOpen = true;
    component.message = '¿Confirmas la acción?';
    fixture.detectChanges();
    const messageEl = fixture.debugElement.query(By.css('.modal__message'));
    expect(messageEl.nativeElement.textContent).toContain('¿Confirmas la acción?');
  });

  it('should emit confirm event when confirm button is clicked', () => {
    const confirmSpy = jest.spyOn(component.confirm, 'emit');
    component.isOpen = true;
    component.message = 'Test';
    fixture.detectChanges();

    const confirmBtn = fixture.debugElement.query(By.css('.modal__btn--confirm'));
    confirmBtn.nativeElement.click();

    expect(confirmSpy).toHaveBeenCalled();
  });

  it('should emit cancel event when cancel button is clicked', () => {
    const cancelSpy = jest.spyOn(component.cancel, 'emit');
    component.isOpen = true;
    component.message = 'Test';
    fixture.detectChanges();

    const cancelBtn = fixture.debugElement.query(By.css('.modal__btn--cancel'));
    cancelBtn.nativeElement.click();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should emit cancel when clicking the overlay background', () => {
    const cancelSpy = jest.spyOn(component.cancel, 'emit');
    component.isOpen = true;
    component.message = 'Test';
    fixture.detectChanges();

    const overlay = fixture.debugElement.query(By.css('.modal-overlay'));
    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: overlay.nativeElement });
    component.onOverlayClick(event);

    expect(cancelSpy).toHaveBeenCalled();
  });
});
