import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent, RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the header element', () => {
    const header = fixture.debugElement.query(By.css('.header'));
    expect(header).not.toBeNull();
  });

  it('should display BTG Pactual brand name', () => {
    const title = fixture.debugElement.query(By.css('.header__title'));
    expect(title.nativeElement.textContent.trim()).toBe('BTG Pactual');
  });

  it('should render navigation links', () => {
    const navLinks = fixture.debugElement.queryAll(By.css('.header__nav-link'));
    expect(navLinks.length).toBe(2);
  });

  it('should have a link to /fondos', () => {
    const links = fixture.debugElement.queryAll(By.css('[routerLink]'));
    const routes = links.map((l) => l.attributes['routerLink']);
    expect(routes).toContain('/fondos');
  });

  it('should have a link to /historial', () => {
    const links = fixture.debugElement.queryAll(By.css('.header__nav-link'));
    const routes = links.map((l) => l.attributes['routerLink']);
    expect(routes).toContain('/historial');
  });

  it('should render the BTG logo icon', () => {
    const icon = fixture.debugElement.query(By.css('.header__icon'));
    expect(icon).not.toBeNull();
  });
});
