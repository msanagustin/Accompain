import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { MessagesService } from '../services/messages/messages.service';
import { StorageService } from '../services/storage/storage.service';

@Component({
  selector: 'app-messages-inbox',
  templateUrl: './messages-inbox.page.html',
  styleUrls: ['./messages-inbox.page.scss'],
})
export class MessagesInboxPage implements OnInit {

  id: number;

  public unread_messages = [];
  public read_messages = [];

  segmentModel: string;
  cargado = false;   // CAMBIO 21

  constructor(
    private messageSrvc: MessagesService,
    private storage: StorageService,
  ) {
    this.segmentModel = "unread_messages";
  }

  ngOnInit() {
    this.getStorage().then(data => {
      this.getMessageList(null);
    })
  }

  ionViewWillEnter() {
    if (this.id) {
      this.getMessageList(null);
    }
  }

  async getStorage(){
    this.id = Number(await this.storage.getString('record_id'));
  }

  getMessageList(event){
    this.messageSrvc.getMessageList(this.id).subscribe(data => {

      this.cargado = true;
      this.unread_messages = data.filter(m => m.mensaje_leido === '0')
      this.read_messages = data.filter(m => m.mensaje_leido === '1')

    if (event)
      event.target.complete();
    }, error => {
    if (event)
      event.target.complete();
    })
  }

}


