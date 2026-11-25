import { TestBed } from '@angular/core/testing';

import { QlqbrService } from './qlqbr.service';

describe('QlqbrService', () => {
  let service: QlqbrService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QlqbrService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});