import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MessagesService } from './../services/messages/messages.service';
import { QuestService } from '../services/quest/quest.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})
export class TabsPage implements OnInit {

  unread: number;
  // CAMBIO 22: número de cuestionarios por hacer de ESTE paciente
  pendientes$: Observable<number> = this.questSrvc.tarjetas$.pipe(map(t => t.filter(x => x.abierto && x.cuenta).length));

  constructor(private messageSrvc: MessagesService, private questSrvc: QuestService) {}

  // CAMBIO 1: aviso de mensajes sin leer al entrar en la app
  ngOnInit() {
    this.messageBadge();
  }

  async messageBadge() {
    await this.messageSrvc.getStorage();   // carga el record_id del paciente
    this.messageSrvc.getMessageList(this.messageSrvc.id).subscribe(data => {
      this.unread = data.filter(m => m.mensaje_leido === '0').length;
    }, () => console.error('No se pudieron cargar los mensajes sin leer'));
  }
}
