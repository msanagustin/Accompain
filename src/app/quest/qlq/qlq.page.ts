import { Component, OnInit } from '@angular/core';
import { DatetimeService } from './../../services/datetime/datetime.service';
import { Qlq } from 'src/app/redcap_interfaces/qlq';
import { QlqService } from 'src/app/services/qlq/qlq.service';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { QuestService } from 'src/app/services/quest/quest.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-qlq',
  templateUrl: './qlq.page.html',
  styleUrls: ['./qlq.page.scss'],
})
export class QlqPage implements OnInit {
  
  qlq_questions;
  qlq_form: Qlq = {};

  enviando = false;   // CAMBIO 9

  constructor(
    private qlqSrvc: QlqService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private router: Router,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) {}

  ngOnInit() {
    this.qlqSrvc.getQlqQuestions().subscribe(data => {
      this.qlq_questions = data
      console.log(this.qlq_questions)
    });
  }

  postQlqForm(): void {

    var date = this.dateTimeSrvc.getCurrentDateTime()
    var date2 = date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate();
    this.qlq_form.fecha_qlq = date2;

    var i = 0;
    for(var key in this.qlq_form){
      i++;
    }
    if(i < 31){
      var camposVacios = 31 - i;
      this.presentAlert(camposVacios);
    } else {
      this.enviarFormulario();
    }
	}

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFormulario(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.qlqSrvc.postQlqForm(this.qlq_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(2);
      this.qlq_form = {};
      this.router.navigateByUrl("tabs/quest");
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar QLQ-C30:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario());
    });
  }

  leaveQuest(): void{
    var i = 0;
    for(var key in this.qlq_form){
      i++;
    }
    if(i == 0){
      this.router.navigateByUrl('tabs/quest');
    } else {
      this.presentAlertConfirm().then(data => {});
    }
  }

  async presentAlert(num: number) {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: 'Hay '+num+' campos vacíos',
      mode:'ios',
      buttons: ['Vale']
    });

    await alert.present();
  }

  async presentToast() {
    const toast = await this.toastCntrl.create({
      message: 'Sus respuestas se han registrado correctamente.',
      duration: 2000,
      mode: 'ios',
      color: "success"
    });
    toast.present();
  }

  async presentAlertConfirm() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Cerrar el cuestionario',
      message: 'Si sale se perderán todos los datos. ¿Desea salir de todas formas?',
      mode:'ios',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.router.navigateByUrl('tabs/quest');
          }
        }
      ]
    });

    await alert.present();
  }

}
