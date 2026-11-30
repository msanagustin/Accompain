import * as moment from 'moment';

// CAMBIO 22: reglas del calendario en funciones puras, para poder probarlas (calendario.spec.ts).
// periodos: fechas de apertura 'DD/MM/YYYY' en orden (2, 4, 6 y 8 semanas, 3, 6 y 12 meses).

export function inicioPeriodo(periodos: string[], i: number): moment.Moment {
  return moment(periodos[i], 'DD/MM/YYYY').startOf('day');
}

// Periodo en el que estamos: -1 si aún no ha llegado el primero. El último no termina nunca.
export function periodoActual(periodos: string[], hoy: moment.Moment): number {
  let actual = -1;
  periodos.forEach((p, i) => {
    const inicio = inicioPeriodo(periodos, i);
    if (inicio.isValid() && hoy.isSameOrAfter(inicio, 'day')) {
      actual = i;
    }
  });
  return actual;
}

// ¿Toca hacerlo hoy? Sí, si no va por delante del calendario y no lo ha hecho ya en este periodo.
// Si se perdió periodos anteriores, solo se le pide el actual (una vez), no todos seguidos.
export function estaAbierto(periodos: string[], hoy: moment.Moment, hechos: number, fechas: string[]): boolean {
  const i = periodoActual(periodos, hoy);
  if (i < 0 || hechos > i) {
    return false;
  }
  const inicio = inicioPeriodo(periodos, i);
  return !fechas.some(f => {
    const d = moment(f, 'YYYY-MM-DD', true);
    return d.isValid() && d.isSameOrAfter(inicio, 'day');
  });
}

// Posición de la apertura que interesa: la actual si está abierto; si no, la siguiente que falte.
// Devuelve periodos.length si ya no queda ninguna.
export function indiceRelevante(periodos: string[], hoy: moment.Moment, hechos: number, abierto: boolean): number {
  const actual = periodoActual(periodos, hoy);
  if (abierto && actual >= 0) {
    return actual;
  }
  for (let j = Math.max(hechos, 0); j < periodos.length; j++) {
    if (inicioPeriodo(periodos, j).isAfter(hoy, 'day')) {
      return j;
    }
  }
  return periodos.length;
}
