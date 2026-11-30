import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Message } from '../../redcap_interfaces/message';

@Injectable({
  providedIn: 'root'
})
export class MessagesService {

  id: number;

  sinLeer = 0;   // para el número de la pestaña
  num_read: number;
  num_unread: number;

  messages: Message[] = [];
  
  constructor(
    private dataSrvc: DataService,
    private storage: StorageService
  ) {
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  // Export de la lista de los mensajes
  getMessageList(id: number): Observable<Message[]> {
    const record: number = id;
    const forms = 'mensajes';
    const fields: string[] = null;

    return this.dataSrvc.export(record, forms, fields).pipe(
      tap((data: Message[]) => { this.sinLeer = (data || []).filter(m => m.mensaje_leido === '0').length; }))
  }

  //Método que obtiene solo un mensaje
  getMessage(id: number){
    this.getMessageList(id)
    // return {...this.messages.find(m => m.id_mensaje=== mensajeId)};
  }

  // Método para importar mensajes para actualizar los campos de respuesta del paciente
  async postMessageForm(record_id: number, message_form: Message): Promise<void>{

    var data: Message[] = [];

    const elem: Message = {
      record_id: record_id,
      redcap_repeat_instrument: "mensajes",
      redcap_repeat_instance: parseInt(message_form.id_mensaje),
      mensajes_complete: 2
    };
    
    data.push(elem);

    data[0].id_mensaje = message_form.id_mensaje
    data[0].fecha_mensaje = message_form.fecha_mensaje //moment(elemento.fecha_mensaje, 'DD-MM-YYYY').format('YYYY-MM-DD'), //Configurar formato?
    data[0].remitente = message_form.remitente
    data[0].asunto = message_form.asunto
    data[0].cuerpo_mensaje = message_form.cuerpo_mensaje
    data[0].respuesta_mensaje = message_form.respuesta_mensaje
    data[0].confirmacion_mensaje = message_form.confirmacion_mensaje
    data[0].mensaje_leido = message_form.mensaje_leido
    data[0].med_leido = message_form.med_leido

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }
  } 
}