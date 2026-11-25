import { TestBed } from '@angular/core/testing';

import { SymptomsmamaService } from './symptomsmama.service';

describe('SymptomsmamaService', () => {
  let service: SymptomsmamaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SymptomsmamaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
