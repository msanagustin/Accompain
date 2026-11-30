import { Injectable } from '@angular/core';

export type TamanoLetra = 'normal' | 'grande' | 'muy-grande';

// CAMBIO 22: tamaño de letra de toda la app. Es una preferencia del móvil, no del paciente.
@Injectable({ providedIn: 'root' })
export class LetraService {
  private readonly CLAVE = 'tamano_letra';
  actual: TamanoLetra = 'normal';

  iniciar(): void {
    let v: any = 'normal';
    try { v = localStorage.getItem(this.CLAVE) || 'normal'; } catch (e) {}
    this.poner(v);
  }

  poner(t: TamanoLetra): void {
    this.actual = ['grande', 'muy-grande'].includes(t) ? t : 'normal';
    const c = document.documentElement.classList;
    c.remove('letra-grande', 'letra-muy-grande');
    if (this.actual !== 'normal') {
      c.add('letra-' + this.actual);
    }
    try { localStorage.setItem(this.CLAVE, this.actual); } catch (e) {}
  }
}
