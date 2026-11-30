import { GrupoCancerService } from './grupo-cancer.service';

describe('Cuestionarios por tipo de cáncer', () => {
  const s = new GrupoCancerService();
  it('mama tiene los suyos y no el QLQ-C30', () => {
    expect(s.tieneCuestionario('8', 'qlqbr')).toBe(true);
    expect(s.tieneCuestionario('8', 'estetica')).toBe(true);
    expect(s.tieneCuestionario('8', 'qlq')).toBe(false);
  });
  it('cada tipo con módulo EORTC recibe el suyo (REDCap manda texto)', () => {
    const esperado: any = { 3: 'CR29', 7: 'HCC18', 10: 'PAN26', 11: 'PR25', 12: 'LC29', 28: 'ANL27' };
    for (let t = 1; t <= 28; t++) {
      expect(s.moduloEortc(String(t))).toBe(esperado[t] || null);
    }
  });
  it('un tipo vacío o desconocido usa lo general', () => {
    expect(s.tieneCuestionario('', 'qlq')).toBe(true);
    expect(s.nombreCancer('')).toBe('cáncer');
  });
});
