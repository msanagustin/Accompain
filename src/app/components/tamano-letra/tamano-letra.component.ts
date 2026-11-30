import { Component } from '@angular/core';
import { LetraService, TamanoLetra } from 'src/app/services/letra/letra.service';

@Component({
  selector: 'app-tamano-letra',
  template: `
    <div class="caja" role="group" aria-label="Tamaño de letra">
      <span class="texto">Tamaño de letra</span>
      <div class="botones">
        <button type="button" *ngFor="let o of opciones" [class.elegido]="letra.actual === o.valor"
          [attr.aria-pressed]="letra.actual === o.valor" [attr.aria-label]="o.nombre" [style.font-size.px]="o.px"
          (click)="letra.poner(o.valor)">A</button>
      </div>
    </div>`,
  styles: [`
    .caja { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; }
    .texto { font-size: 17px; color: #12303a; }
    .botones { display: flex; gap: 8px; }
    button { width: 52px; height: 48px; border: 2px solid #1f6391; border-radius: 12px; background: #fff; color: #12303a; font-weight: 700; }
    button.elegido { background: #1f6391; color: #fff; }
  `]
})
export class TamanoLetraComponent {
  opciones: { valor: TamanoLetra, nombre: string, px: number }[] = [
    { valor: 'normal', nombre: 'Letra normal', px: 16 },
    { valor: 'grande', nombre: 'Letra grande', px: 21 },
    { valor: 'muy-grande', nombre: 'Letra muy grande', px: 26 }
  ];
  constructor(public letra: LetraService) {}
}
