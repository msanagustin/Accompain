import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import { Feedback } from 'src/app/redcap_interfaces/feedback';
import { DatetimeService } from 'src/app/services/datetime/datetime.service';

import { FeedbackService } from 'src/app/services/feedback/feedback.service';
import { QuestService } from 'src/app/services/quest/quest.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.page.html',
  styleUrls: ['./feedback.page.scss'],
})
export class FeedbackPage implements OnInit {

  feedback_questions; 
  feedback_form: Feedback = {};
  enviando = false;   // CAMBIO 9

  constructor(
    private feedbackSrvc: FeedbackService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private modalCntrl: ModalController,
    private router: Router,
    private errorAlert: ErrorAlertService,   // CAMBIO 9
    private questSrvc: QuestService         // CAMBIO 21
  ) {}

  ngOnInit() {
    this.feedbackSrvc.getFeedbackQuestions().subscribe(data => {
      this.feedback_questions = data
    });
  }

  // postFeedbackForm(): void {
    
  //   var date = this.dateTimeSrvc.getCurrentDateTime()
  //   var date2 = date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate();
  //   this.feedback_form.fecha_usabilidad = date2;

  //   var i = 0;
  //   for(var key in this.feedback_form){
  //     i++;
  //   }

  //   if(i < 9){
  //     var camposVacios = 31 - i;
  //     this.presentAlert(camposVacios);
  //   } else {
  //     this.feedbackSrvc.postFeedbackForm(this.feedback_form).then(()=>{
  //       this.feedback_form = {};
        
  //       //this.dismissModal();
  //       this.router.navigateByUrl("tabs/home")

  //       this.presentToast();
  //     }).catch((err) => console.log(err));
  //   }
  // }
  postFeedbackForm(): void {
    const formattedDate = this.dateTimeSrvc.getFechaRedcap();   // CAMBIO 21
    this.feedback_form.fecha_usabilidad = formattedDate;
  
    const totalPreguntas = 10; // ✅ Número fijo
    const respuestas = Object.keys(this.feedback_form)
      .filter(key => key.startsWith('p_') && this.feedback_form[key] != null)
      .length;
  
    if (respuestas < totalPreguntas) {
      const camposVacios = totalPreguntas - respuestas;
      this.presentAlert(camposVacios);
    } else {
      this.enviarFeedback();
    }
  }

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFeedback(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.feedbackSrvc.postFeedbackForm(this.feedback_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(8);   // CAMBIO 21
      this.feedback_form = {};
      this.router.navigateByUrl("tabs/home");
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar feedback:', err);
      this.errorAlert.envioFallido(() => this.enviarFeedback(), undefined, err);
    });
  }
  
  
  // leaveModal() o leaveQuest() dependiendo de cómo usemos feedback
  leaveModal(): void{
    if(Object.keys(this.feedback_form).length == 0){
      this.dismissModal();
    } else {
      this.presentAlertConfirm();
    }
  }

  leaveQuest(): void{
    var i = 0;
    for(var key in this.feedback_form){
      i++;
    }
    if(i == 0){
      this.router.navigateByUrl('tabs/home');
    } else {
      this.presentAlertConfirm().then(data => {});
    }
  }
  // ====================================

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
      duration: 4000,
      cssClass: 'toast-grande',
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
            this.dismissModal();
          }
        }
      ]
    });

    await alert.present();
  }

  dismissModal(): void {
		this.modalCntrl.dismiss().then().catch();
  }


}
