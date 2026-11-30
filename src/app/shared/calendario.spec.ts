import * as moment from 'moment';
import { estaAbierto, indiceRelevante, periodoActual } from './calendario';

const P = ['04/12/2026', '18/12/2026', '01/01/2027', '15/01/2027', '20/02/2027', '20/05/2027', '20/11/2027'];
const dia = (d: string) => moment(d, 'YYYY-MM-DD');

describe('Calendario de cuestionarios', () => {
  it('antes de la primera fecha no hay periodo y todo está cerrado', () => {
    expect(periodoActual(P, dia('2026-12-03'))).toBe(-1);
    expect(estaAbierto(P, dia('2026-12-03'), 0, [])).toBe(false);
  });
  it('se abre el mismo día', () => expect(estaAbierto(P, dia('2026-12-04'), 0, [])).toBe(true));
  it('se cierra al hacerlo', () => expect(estaAbierto(P, dia('2026-12-05'), 1, ['2026-12-05'])).toBe(false));
  it('cambia de año sin error', () => expect(estaAbierto(P, dia('2027-01-01'), 2, ['2026-12-04', '2026-12-18'])).toBe(true));
  it('si se perdió periodos, solo se pide el actual y una vez', () => {
    expect(estaAbierto(P, dia('2027-02-25'), 1, ['2026-12-04'])).toBe(true);
    expect(estaAbierto(P, dia('2027-02-25'), 2, ['2026-12-04', '2027-02-25'])).toBe(false);
    expect(estaAbierto(P, dia('2027-05-20'), 2, ['2026-12-04', '2027-02-25'])).toBe(true);
  });
  it('si el médico lo adelantó, no se repite en esa apertura', () => expect(estaAbierto(P, dia('2026-12-04'), 1, ['2026-11-30'])).toBe(false));
  it('los 12 meses quedan abiertos hasta completarlo', () => {
    expect(estaAbierto(P, dia('2027-11-19'), 6, ['2027-05-20'])).toBe(false);
    expect(estaAbierto(P, dia('2027-11-20'), 6, ['2027-05-20'])).toBe(true);
    expect(estaAbierto(P, dia('2028-03-01'), 6, ['2027-05-20'])).toBe(true);
    expect(estaAbierto(P, dia('2028-03-02'), 7, ['2028-03-01'])).toBe(false);
  });
  it('la siguiente fecha nunca está en el pasado', () => {
    expect(indiceRelevante(P, dia('2026-11-30'), 1, false)).toBe(1);
    expect(indiceRelevante(P, dia('2027-02-25'), 2, false)).toBe(5);
    expect(indiceRelevante(P, dia('2027-02-25'), 1, true)).toBe(4);
    expect(indiceRelevante(P, dia('2028-03-02'), 7, false)).toBe(7);
  });
});
