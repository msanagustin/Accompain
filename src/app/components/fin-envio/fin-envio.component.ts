import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

// CAMBIO 22: pantalla de "enviado", clara y sin prisa
@Component({
  selector: 'app-fin-envio',
  template: `
    <ion-content class="fin">
      <div class="centro">
        <ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>
        <h1 tabindex="-1">Respuestas enviadas</h1>
        <p>Muchas gracias. Su equipo médico ya puede verlas.</p>
        <p class="proximo" *ngIf="proximo">{{ proximo }}</p>
        <ion-button mode="ios" expand="block" size="large" *ngIf="pendientes > 0" (click)="cerrar('quest')">
          {{ pendientes === 1 ? 'Hacer el que falta' : 'Ver los ' + pendientes + ' que faltan' }}
        </ion-button>
        <ion-button mode="ios" expand="block" size="large" [fill]="pendientes > 0 ? 'outline' : 'solid'" (click)="cerrar('home')">Volver al inicio</ion-button>
      </div>
    </ion-content>`,
  styles: [`
    .centro { min-height: 100%; display: flex; flex-direction: column; justify-content: center; padding: 24px; text-align: center; max-width: 520px; margin: 0 auto; }
    ion-icon { font-size: 96px; color: #1e7e34; margin: 0 auto 8px; }
    h1 { font-size: 28px; font-weight: 800; color: #12303a; margin: 0 0 8px; outline: none; }
    p { font-size: 19px; line-height: 1.45; color: #333; margin: 0 0 14px; }
    .proximo { background: #eef4f9; border-radius: 14px; padding: 14px; color: #12303a; font-weight: 600; }
    ion-button { margin-top: 12px; min-height: 56px; font-weight: 700; }
  `]
})
export class FinEnvioComponent {
  @Input() proximo = '';
  @Input() pendientes = 0;
  constructor(private modal: ModalController) {}
  cerrar(destino: string) { this.modal.dismiss({ destino }); }
}
