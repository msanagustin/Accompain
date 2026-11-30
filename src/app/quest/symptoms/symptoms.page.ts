import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Symptoms } from 'src/app/redcap_interfaces/symptoms';
import { DatetimeService } from 'src/app/services/datetime/datetime.service';
import { QuestService } from 'src/app/services/quest/quest.service';
import { SymptomsService } from 'src/app/services/symptoms/symptoms.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-symptoms',
  templateUrl: './symptoms.page.html',
  styleUrls: ['./symptoms.page.scss'],
})
export class SymptomsPage implements OnInit {

  symptoms_questions = []; // Para almacenar todas las preguntas del JSON
  symptoms_form: Symptoms = {};

  enviando = false;   // CAMBIO 9

  constructor(
    private symptomsSrvc: SymptomsService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private router: Router,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) { }

  ngOnInit() {
    this.symptomsSrvc.getSymptomsQuestions().subscribe(data => {
      this.symptoms_questions = data;
      console.log(this.symptoms_questions);
    });
  }

  // Subpreguntas que hay que contestar: solo las de los síntomas marcados con "Sí"
  subpreguntas(symptom: any): any[] {
    const si = symptom.answers.find((r: any) => r.redcap_value === 1);
    return this.symptoms_form[symptom.redcap_value] === 1 && si && si.properties ? si.properties : [];
  }

  private vacia(clave: string): boolean {
    const v = this.symptoms_form[clave];
    return v === undefined || v === null || String(v).trim() === '';
  }

  postSymptomsForm() {
    this.symptoms_form.fecha_sintomas = this.dateTimeSrvc.getFechaRedcap();   // CAMBIO 21

    let vacios = 0;
    this.symptoms_questions.forEach((q: any) => {
      if (this.vacia(q.redcap_value)) { vacios++; }
      const visibles = this.subpreguntas(q);
      visibles.forEach((p: any) => { if (this.vacia(p.redcap_value)) { vacios++; } });
      // Si el síntoma es "No", se borra lo que se hubiera contestado antes en sus subpreguntas
      if (visibles.length === 0) {
        q.answers.forEach((r: any) => (r.properties || []).forEach((p: any) => {
          if (p.redcap_value in this.symptoms_form) { this.symptoms_form[p.redcap_value] = ''; }
        }));
      }
    });

    if (vacios > 0) {
      this.presentAlert(vacios);
    } else {
      this.enviarFormulario();
    }
  }

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFormulario(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.symptomsSrvc.postSymptomsForm(this.symptoms_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(3);
      this.symptoms_form = {};
      this.router.navigateByUrl('tabs/quest');
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar síntomas:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario(), undefined, err);
    });
  }


  leaveQuest(): void{
    var i = 0;
    for(var key in this.symptoms_form){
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
      message: num === 1 ? 'Le falta 1 respuesta.' : `Le faltan ${num} respuestas.`,
      mode: 'ios',
      buttons: ['Vale']
    });

    await alert.present();
  }

  leaveQuest2() {
    if (Object.keys(this.symptoms_form).length === 0) {   // sin respuestas no hay nada que perder
      this.router.navigateByUrl('tabs/quest');
      return;
    }
    this.alertCntrl.create({
      header: '¿Seguro que quiere salir del cuestionario?',
      message: 'Si sale, perderá las respuestas.',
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
    }).then(alert => alert.present());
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
      mode: 'ios',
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
