import { Directive, Injector, OnInit } from '@angular/core';
import { AlertController, NavController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { DatetimeService } from 'src/app/services/datetime/datetime.service';
import { DraftService } from 'src/app/services/draft/draft.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';
import { FinEnvioService } from 'src/app/services/fin-envio/fin-envio.service';
import { QuestService } from 'src/app/services/quest/quest.service';

// CAMBIO 22: lo común a todos los cuestionarios de una pregunta por pantalla:
// cargar, recuperar el borrador, guardarlo en cada respuesta, enviar y cerrar.
@Directive()
export abstract class CuestionarioBase implements OnInit {
  abstract clave: string;         // nombre del borrador
  abstract numero: number;        // el de QuestService.blockQuest()
  abstract titulo: string;
  abstract campoFecha: string;
  permiteVacias = false;

  preguntas: any[] = [];
  respuestas: any = {};
  indice = 0;
  enviando = false;

  protected draft: DraftService;
  protected questSrvc: QuestService;
  protected alertCntrl: AlertController;
  protected errorAlert: ErrorAlertService;
  protected fechaSrvc: DatetimeService;
  protected fin: FinEnvioService;
  protected nav: NavController;

  constructor(inj: Injector) {
    this.draft = inj.get(DraftService);
    this.questSrvc = inj.get(QuestService);
    this.alertCntrl = inj.get(AlertController);
    this.errorAlert = inj.get(ErrorAlertService);
    this.fechaSrvc = inj.get(DatetimeService);
    this.fin = inj.get(FinEnvioService);
    this.nav = inj.get(NavController);
  }

  protected abstract obtenerPreguntas(): Observable<any>;
  protected abstract publicar(datos: any): Promise<void>;
  // Datos propios que también van en el borrador (BPI: zonas del cuerpo)
  protected extraBorrador(): any { return null; }
  protected restaurarExtra(extra: any): void {}
  protected hayExtra(): boolean { return false; }

  async ngOnInit() {
    const preguntas: any[] = await this.obtenerPreguntas().toPromise();
    this.preparar(preguntas);
    const b = await this.draft.cargar(this.clave);
    if (b && await this.preguntarContinuar()) {
      this.respuestas = b.respuestas || {};
      this.restaurarExtra(b.extra);
      this.indice = b.indice || 0;
    }
    this.preguntas = preguntas;
  }

  protected preparar(preguntas: any[]): void {}

  private async preguntarContinuar(): Promise<boolean> {
    const alert = await this.alertCntrl.create({
      mode: 'ios', backdropDismiss: false,
      header: 'Lo dejó a medias',
      message: '¿Quiere seguir por donde iba?',
      buttons: [{ text: 'Empezar de nuevo', role: 'nuevo' }, { text: 'Seguir', role: 'seguir' }]
    });
    await alert.present();
    const r = await alert.onDidDismiss();
    if (r.role !== 'seguir') {
      await this.draft.borrar(this.clave);
      return false;
    }
    return true;
  }

  alCambiar(indice: number): void {
    this.indice = indice;
    if (this.empezado()) {
      this.draft.guardar(this.clave, { respuestas: this.respuestas, indice, extra: this.extraBorrador() });
    }
  }

  protected empezado(): boolean {
    return Object.keys(this.respuestas).length > 0 || this.hayExtra();
  }

  // Solo las respuestas de las preguntas que se ven: si se cambió un "Sí" por un "No", las otras no van
  protected visibles(): any {
    const out: any = {};
    const meter = (k: string) => {
      const v = this.respuestas[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') { out[k] = v; }
    };
    this.preguntas.forEach(q => {
      if (q.condition) {
        const base = this.preguntas.find(x => x.id === q.condition.question_id);
        if (!base || !q.condition.valid_values.includes(this.respuestas[base.redcap_value])) { return; }
      }
      meter(q.redcap_value);
      const el = (q.answers || []).find((a: any) => a.redcap_value === this.respuestas[q.redcap_value]);
      ((el && el.properties) || []).forEach((p: any) => meter(p.redcap_value));
    });
    return out;
  }

  enviar(): void {
    if (this.enviando) { return; }
    this.enviando = true;
    const datos = { ...this.visibles(), [this.campoFecha]: this.fechaSrvc.getFechaRedcap() };
    this.publicar(datos).then(() => this.terminar(), err => {
      this.enviando = false;
      console.error('No se pudo enviar el cuestionario', err && err.status);
      this.errorAlert.envioFallido(() => this.enviar(), undefined, err);
    });
  }

  // Ya está guardado en REDCap: pase lo que pase aquí, no se vuelve a ofrecer enviarlo
  private async terminar(): Promise<void> {
    try {
      await this.draft.borrar(this.clave);
      this.questSrvc.blockQuest(this.numero);
      await this.fin.mostrar(this.numero);
    } catch (err) {
      this.nav.navigateBack('/tabs/quest');
    }
    this.enviando = false;
    this.respuestas = {};
  }

  async salir(): Promise<void> {
    if (!this.empezado()) {
      this.nav.navigateBack('/tabs/quest');
      return;
    }
    const alert = await this.alertCntrl.create({
      mode: 'ios',
      header: '¿Quiere dejarlo para luego?',
      message: 'Sus respuestas se quedan guardadas en este móvil durante 2 días.',
      cssClass: 'alerta-vertical',
      buttons: [
        { text: 'Seguir contestando', role: 'cancel' },
        { text: 'Guardar y salir', handler: () => { this.alCambiar(this.indice); this.nav.navigateBack('/tabs/quest'); } },
        { text: 'Borrar y salir', role: 'destructive', handler: () => { this.draft.borrar(this.clave); this.nav.navigateBack('/tabs/quest'); } }
      ]
    });
    await alert.present();
  }
}
