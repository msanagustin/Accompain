import { Injectable } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';
import { FinEnvioComponent } from 'src/app/components/fin-envio/fin-envio.component';
import { QuestService } from '../quest/quest.service';

@Injectable({ providedIn: 'root' })
export class FinEnvioService {
  constructor(private modal: ModalController, private nav: NavController, private questSrvc: QuestService) {}

  // numero: el mismo de blockQuest()
  async mostrar(numero: number): Promise<void> {
    try {
      await this.questSrvc.actualizar();
    } catch (err) {}   // sin conexión se enseña igualmente: las respuestas ya están guardadas
    const t = this.questSrvc.tarjetas.find(x => x.numero === numero);
    const m = await this.modal.create({
      component: FinEnvioComponent,
      backdropDismiss: false,
      componentProps: {
        proximo: t && t.proxima ? `El próximo será a partir del ${t.proxima}.` : '',
        pendientes: this.questSrvc.pendientes.length
      }
    });
    await m.present();
    const r = await m.onDidDismiss();
    this.nav.navigateBack(r.data && r.data.destino === 'quest' ? '/tabs/quest' : '/tabs/home');
  }
}
