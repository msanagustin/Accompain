import { Component } from '@angular/core';
import * as moment from 'moment';
import { Message } from '../redcap_interfaces/message';
import { MessagesService } from '../services/messages/messages.service';

@Component({
  selector: 'app-messages-inbox',
  templateUrl: './messages-inbox.page.html',
  styleUrls: ['./messages-inbox.page.scss'],
})
export class MessagesInboxPage {

  unread_messages: Message[] = [];
  read_messages: Message[] = [];
  segmentModel = 'unread_messages';
  cargado = false;
  error = false;

  constructor(private messageSrvc: MessagesService) {}

  ionViewWillEnter() {
    this.getMessageList(null);
  }

  get lista(): Message[] {
    return this.segmentModel === 'unread_messages' ? this.unread_messages : this.read_messages;
  }

  async getMessageList(event): Promise<void> {
    this.error = false;
    try {
      await this.messageSrvc.getStorage();
      const data = await this.messageSrvc.getMessageList(this.messageSrvc.id).toPromise();
      // Primero los más recientes
      const orden = [...(data || [])].sort((a, b) => String(b.fecha_mensaje).localeCompare(String(a.fecha_mensaje)) || Number(b.id_mensaje) - Number(a.id_mensaje));
      this.unread_messages = orden.filter(m => m.mensaje_leido === '0');
      this.read_messages = orden.filter(m => m.mensaje_leido === '1');
      this.cargado = true;
    } catch (err) {
      this.error = true;
      console.error('No se pudieron cargar los mensajes');
    }
    if (event) {
      event.target.complete();
    }
  }

  pideRespuesta(m: Message): boolean {
    return m.respuesta_mensaje === '1' && m.confirmacion_mensaje !== '1' && m.confirmacion_mensaje !== '2';
  }

  fecha(f: string): string {
    const d = moment(f, 'YYYY-MM-DD', true);
    return d.isValid() ? d.format('DD/MM/YYYY') : (f || '');
  }
}
