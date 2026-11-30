import { Component } from '@angular/core';

// CAMBIO 28: la app no atiende urgencias y hay que decirlo a la vista
@Component({
  selector: 'app-aviso-urgencias',
  template: `<p class="aviso"><ion-icon name="information-circle-outline" aria-hidden="true"></ion-icon>
    <span>Esta aplicación no atiende urgencias. Si es una urgencia, <b>llame al 112</b>.</span></p>`,
  styles: [`
    .aviso { display: flex; align-items: center; gap: 12px; margin: 20px 0 0; padding: 12px 16px; border: 1px solid #b9cfdf; border-radius: 14px; background: #f3f7fa; color: #12303a; font-size: 16px; line-height: 1.4; }
    ion-icon { font-size: 26px; flex: none; color: #1f6391; }
  `]
})
export class AvisoUrgenciasComponent {}
