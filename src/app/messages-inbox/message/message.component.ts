import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular';
import * as moment from 'moment';
import { Message } from 'src/app/redcap_interfaces/message';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-message',
  templateUrl: './message.component.html',
  styleUrls: ['./message.component.scss'],
})
export class MessageComponent implements OnInit {

  message: Message = null;
  cargado = false;
  error = false;
  guardando = false;
  private messageId: string;

  constructor(
    private actRoute: ActivatedRoute,
    private messageSrvc: MessagesService,
    private toastCntrl: ToastController,
    private nav: NavController,
    private errorAlert: ErrorAlertService) { }   // CAMBIO 9

  ngOnInit() {
    this.messageId = this.actRoute.snapshot.paramMap.get('emailId');
    this.getMessage();
  }

  async getMessage(): Promise<void> {
    this.error = false;
    this.cargado = false;
    try {
      await this.messageSrvc.getStorage();
      const data = await this.messageSrvc.getMessageList(this.messageSrvc.id).toPromise();
      this.message = (data || []).find(m => String(m.id_mensaje) === this.messageId) || null;
    } catch (err) {
      this.error = true;
      console.error('No se pudo abrir el mensaje');
    }
    this.cargado = true;
  }

  fecha(f: string): string {
    const d = moment(f, 'YYYY-MM-DD', true);
    return d.isValid() ? d.format('DD/MM/YYYY') : (f || '');
  }

  // CAMBIO 9: la pantalla solo cambia cuando REDCap confirma
  private async guardar(cambio: Partial<Message>): Promise<void> {
    this.guardando = true;
    try {
      await this.messageSrvc.postMessageForm(this.messageSrvc.id, { ...this.message, ...cambio });
      this.message = { ...this.message, ...cambio };
    } finally {
      this.guardando = false;
    }
  }

  changeReadStatus(): void {
    if (this.guardando) { return; }
    this.guardar({ mensaje_leido: this.message.mensaje_leido === '1' ? '0' : '1' })
      .then(() => this.nav.navigateBack('/tabs/messages-inbox'))
      .catch(err => {
        console.error('No se pudo guardar el estado del mensaje', err && err.status);
        this.errorAlert.envioFallido(() => this.changeReadStatus(), 'No se ha podido guardar el cambio', err);
      });
  }

  changeConfirmationStatus(valor: string): void {
    if (this.guardando || this.message.confirmacion_mensaje === valor) { return; }
    this.guardar({ confirmacion_mensaje: valor })
      .then(() => this.presentToast(valor === '1'
        ? 'Su respuesta se ha guardado. Recibirá un nuevo mensaje con nueva información.'
        : 'Su respuesta se ha guardado.'))
      .catch(err => {
        console.error('No se pudo guardar la respuesta', err && err.status);
        this.errorAlert.envioFallido(() => this.changeConfirmationStatus(valor), 'No se ha podido guardar su respuesta', err);
      });
  }

  async presentToast(message: string) {
    const toast = await this.toastCntrl.create({
      message,
      duration: 4000,
      cssClass: 'toast-grande',
      mode: 'ios',
      color: 'success'
    });
    toast.present();
  }
}
