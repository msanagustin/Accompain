import { TestBed } from '@angular/core/testing';

import { QlqService } from './qlq.service';

describe('QlqService', () => {
  let service: QlqService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QlqService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
