import { TestBed } from '@angular/core/testing';

import { BpiService } from './bpi.service';

describe('BpiService', () => {
  let service: BpiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BpiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
