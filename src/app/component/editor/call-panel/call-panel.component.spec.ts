import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallPanelComponent } from './call-panel.component';

describe('CallPanelComponent', () => {
  let component: CallPanelComponent;
  let fixture: ComponentFixture<CallPanelComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallPanelComponent]
    });
    fixture = TestBed.createComponent(CallPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
