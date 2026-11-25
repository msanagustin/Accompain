import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { QlqbrPage } from './qlqbr.page';

describe('QlqbrPage', () => {
  let component: QlqbrPage;
  let fixture: ComponentFixture<QlqbrPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QlqbrPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(QlqbrPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});