import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { QlqPage } from './qlq.page';

describe('QlqPage', () => {
  let component: QlqPage;
  let fixture: ComponentFixture<QlqPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QlqPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(QlqPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
