import { Component } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { PARTES_MODULO, ParteModulo } from 'src/app/const/oncogeriatrico';

type Quien = 'solo' | 'ayuda' | 'otro';

// CAMBIO 30: maqueta del módulo oncogeriátrico. Nada de lo que se marca aquí se guarda.
@Component({
  selector: 'app-dia-a-dia',
  templateUrl: './dia-a-dia.page.html',
  styleUrls: ['./dia-a-dia.page.scss']
})
export class DiaADiaPage {

  readonly partes = PARTES_MODULO;
  readonly opciones: { valor: Quien, titulo: string, resumen: string }[] = [
    { valor: 'solo', titulo: 'Yo, sin ayuda', resumen: '' },
    { valor: 'ayuda', titulo: 'Yo, con ayuda', resumen: 'Alguien me lee o pulsa, pero respondo yo' },
    { valor: 'otro', titulo: 'Otra persona por mí', resumen: 'Un familiar o la persona que me cuida' }
  ];
  readonly parentescos = ['Pareja', 'Hijo o hija', 'Otro familiar', 'Cuidador o cuidadora'];

  quien: Quien = null;
  parentesco: string = null;

  constructor(private alertCntrl: AlertController) {}

  get listo(): boolean {
    return this.quien === 'solo' || this.quien === 'ayuda' || (this.quien === 'otro' && !!this.parentesco);
  }

  elegir(valor: Quien): void {
    this.quien = valor;
    if (valor !== 'otro') {
      this.parentesco = null;
    }
  }

  bloqueada(p: ParteModulo): boolean {
    return this.quien === 'otro' && !!p.soloPaciente;
  }

  async abrir(p: ParteModulo): Promise<void> {
    const alert = await this.alertCntrl.create({
      mode: 'ios',
      header: p.titulo,
      message: this.bloqueada(p)
        ? 'Esta parte solo la puede contestar el propio paciente.'
        : 'Aquí se abrirán las preguntas. Todavía no están disponibles: las tiene que confirmar su equipo médico.',
      buttons: ['Entendido']
    });
    await alert.present();
  }
}
