import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagramBuilderComponent } from './diagram-builder.component';

describe('DiagramBuilderComponent', () => {
  let component: DiagramBuilderComponent;
  let fixture: ComponentFixture<DiagramBuilderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DiagramBuilderComponent]
    });
    fixture = TestBed.createComponent(DiagramBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
