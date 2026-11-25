import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';

// CAMBIO 12.2: política de privacidad (documento de OSSI)
@Component({
  selector: 'app-modal-privacidad',
  templateUrl: './modal-privacidad.component.html',
  styleUrls: ['./modal-privacidad.component.scss'],
})
export class ModalPrivacidadComponent {
  constructor(private modalCntrl: ModalController) { }
  leaveModal(): void { this.modalCntrl.dismiss({}); }
}
