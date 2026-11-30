import { Component, OnInit, Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Message } from 'src/app/redcap_interfaces/message';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { StorageService } from 'src/app/services/storage/storage.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-message',
  templateUrl: './message.component.html',
  styleUrls: ['./message.component.scss'],
})
export class MessageComponent implements OnInit {

  id: number;
  public messageId: string;
  public message: Message = {};

  constructor(
    private storage: StorageService,
    private actRoute: ActivatedRoute,
    private messageSrvc: MessagesService,
    private toastCntrl: ToastController,
    private router: Router,
    private renderer: Renderer2,
    private errorAlert: ErrorAlertService) { }   // CAMBIO 9

  ngOnInit() {
    this.actRoute.paramMap.subscribe((paramMap) => {
      this.messageId = paramMap.get('emailId');
    })
    this.getStorage().then(data => {
      this.getMessage(null);
    })
  }

  ionViewWillEnter() {
    if(this.message.respuesta_mensaje ==='1'){
      this.getConfirmation();
    }
  }

  async getStorage(){
    this.id = Number(await this.storage.getString('record_id'));
  }

  getMessage(event){
    this.messageSrvc.getMessageList(this.id).subscribe(data => {
      this.message = data.filter(m => m.id_mensaje === this.messageId)[0]
    })
  }

  changeReadStatus(){
    if (this.message.mensaje_leido==='1'){
      this.message.mensaje_leido = '0';
    } else {
      this.message.mensaje_leido = '1';
    }

    // CAMBIO 9: confirmar con REDCap
    this.messageSrvc.postMessageForm(this.id, this.message).then(() => {
      this.router.navigate(['tabs/messages-inbox']);
    }).catch(err => {
      console.error('Error al guardar el estado del mensaje:', err);
      // se deshace el cambio local para que la pantalla no mienta
      this.message.mensaje_leido = this.message.mensaje_leido === '1' ? '0' : '1';
      this.errorAlert.envioFallido(() => this.changeReadStatus(), 'No se ha podido guardar el cambio', err);
    });

    //this.messages.splice(parseInt(id,10)-1,1,message);
  }
  
  getConfirmation(){
    const valor = this.message.confirmacion_mensaje;

    if(valor==='1'){
      const denegar = document.querySelector('#denegar');
      const aceptar = document.querySelector('#aceptar');
      this.renderer.setAttribute(denegar,'fill','solid');
      this.renderer.setAttribute(aceptar,'fill','outline');
      this.renderer.setAttribute(denegar,'strong','true');
      this.renderer.setAttribute(aceptar,'strong','false');
    } else if(valor==='2') {
      const aceptar = document.querySelector('#aceptar');
      const denegar = document.querySelector('#denegar');
      this.renderer.setAttribute(aceptar,'fill','solid');
      this.renderer.setAttribute(denegar,'fill','outline');
      this.renderer.setAttribute(aceptar,'strong','true');
      this.renderer.setAttribute(denegar,'strong','false');
    } else {
      const aceptar = document.querySelector('#aceptar');
      const denegar = document.querySelector('#denegar');
      this.renderer.setAttribute(aceptar,'fill','outline');
      this.renderer.setAttribute(denegar,'fill','outline');
    }
  }

  changeConfirmationStatus(valor){
    this.message.confirmacion_mensaje = valor;
    let aviso: string = null;   // CAMBIO 9: el aviso se muestra solo si REDCap confirma

    if(valor==='1'){
      const denegar = document.querySelector('#denegar');
      const aceptar = document.querySelector('#aceptar');
      this.renderer.setAttribute(denegar,'fill','solid');
      this.renderer.setAttribute(aceptar,'fill','outline');
      aviso = 'MENSAJE RECHAZADO: recibirá un nuevo mensaje con nueva información.';
    } else if(valor==='2') {
      const aceptar = document.querySelector('#aceptar');
      const denegar = document.querySelector('#denegar');
      this.renderer.setAttribute(aceptar,'fill','solid');
      this.renderer.setAttribute(denegar,'fill','outline');
      aviso = 'MENSAJE CONFIRMADO: la información ha sido guardada!';
    }
    
    this.messageSrvc.postMessageForm(this.id, this.message).then(() => {
      if (aviso) { this.presentToast(aviso); }
    }).catch(err => {
      console.error('Error al guardar la confirmación:', err);
      this.errorAlert.envioFallido(() => this.changeConfirmationStatus(valor), 'No se ha podido guardar el cambio', err);
    });

  }

  async presentToast(message: string) {
    const toast = await this.toastCntrl.create({
      message: message,
      duration: 4000,
      mode: 'ios',
      color: 'dark'
    });
    toast.present();
  }

  back(){
    this.router.navigateByUrl("/messages-inbox");
  }

}
