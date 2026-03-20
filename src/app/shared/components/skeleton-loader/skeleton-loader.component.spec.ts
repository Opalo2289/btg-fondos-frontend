import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

describe('SkeletonLoaderComponent', () => {
  let component: SkeletonLoaderComponent;
  let fixture: ComponentFixture<SkeletonLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonLoaderComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to 5 rows', () => {
    expect(component.rows).toBe(5);
  });

  it('should default to 4 columns', () => {
    expect(component.columns).toBe(4);
  });

  it('should render the correct number of skeleton cards', () => {
    component.rows = 3;
    fixture.detectChanges();
    const cards = fixture.debugElement.queryAll(By.css('.skeleton-card'));
    expect(cards.length).toBe(3);
  });

  it('should expose rowsArray with correct length', () => {
    component.rows = 4;
    expect(component.rowsArray.length).toBe(4);
  });

  it('should expose columnsArray with correct length', () => {
    component.columns = 6;
    expect(component.columnsArray.length).toBe(6);
  });
});
