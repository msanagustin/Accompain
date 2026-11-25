import { MessagesService } from './../services/messages/messages.service';
import { Component, OnInit } from '@angular/core';
import { QuestService } from '../services/quest/quest.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})
export class TabsPage implements OnInit {

  unread: number;
  quest: boolean;

  constructor(
    private messageSrvc: MessagesService,
    private questSrvc: QuestService)
   {}

  // ===== CAMBIO 1 (inicio): aviso de mensajes sin leer al entrar en la app =====
  ngOnInit() {
    this.messageBadge();
  }

  async messageBadge() {
    // ANTES (comentado, no existía getUnreadMessages en el servicio):
    // this.unread = this.messageSrvc.getUnreadMessages().length;

    await this.messageSrvc.getStorage();   // carga el record_id del paciente
    this.messageSrvc.getMessageList(this.messageSrvc.id).subscribe(data => {
      this.unread = data.filter(m => m.mensaje_leido === '0').length;
    }, err => console.error('No se pudieron cargar los mensajes sin leer:', err));
  }
  // ===== CAMBIO 1 (fin) =====
  
  questBadge(){
    if(this.questSrvc.loadQuestBadge()){
      this.quest = true;
    } else {
      this.quest = false;
    }
  }


}

