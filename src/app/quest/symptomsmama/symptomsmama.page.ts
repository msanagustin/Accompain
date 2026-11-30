import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Symptomsmama } from 'src/app/redcap_interfaces/symptomsmama';
import { DatetimeService } from 'src/app/services/datetime/datetime.service';
import { QuestService } from 'src/app/services/quest/quest.service';
import { SymptomsmamaService } from 'src/app/services/symptomsmama/symptomsmama.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-symptomsmama',
  templateUrl: './symptomsmama.page.html',
  styleUrls: ['./symptomsmama.page.scss'],
})
export class SymptomsmamaPage implements OnInit {

  symptomsmama_questions = [];
  symptomsmama_form: Symptomsmama = {};
  showQuestions: boolean = false;

  enviando = false;   // CAMBIO 9

  constructor(
    private symptomsmamaSrvc: SymptomsmamaService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private router: Router,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) { }

  ngOnInit() {
    this.symptomsmamaSrvc.getSymptomsmamaQuestions().subscribe(data => {
      this.symptomsmama_questions = data;
      console.log(this.symptomsmama_questions);
      this.showQuestions = true;
    });
  }

  postSymptomsmamaForm() {
    const date2 = this.dateTimeSrvc.getFechaRedcap();   // CAMBIO 21
    this.symptomsmama_form.fecha_sintomas_mama = date2;

    // Calcular total de preguntas (principales + subpreguntas activas)
    let totalQuestions = 0;
    this.symptomsmama_questions.forEach(question => {
      totalQuestions++;
      if (this.symptomsmama_form[question.redcap_value] == 1 && question.answers[1].properties) {
        totalQuestions += question.answers[1].properties.length;
      }
    });

    const answeredQuestions = Object.keys(this.symptomsmama_form).length;

    if (answeredQuestions < totalQuestions + 1) {
      const camposVacios = totalQuestions - answeredQuestions;
      this.presentIncompleteAlert(camposVacios);
    } else {
      this.enviarFormulario();
    }
  }

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFormulario(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.symptomsmamaSrvc.postSymptomsmamaForm(this.symptomsmama_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(6);   // CAMBIO 21: antes 3 (cerraba Síntomas general)
      this.symptomsmama_form = {};
      this.router.navigateByUrl('tabs/quest');
      this.presentToast();
      this.showQuestions = false;
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar síntomas mama:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario(), undefined, err);
    });
  }

  leaveQuest(): void {
    let i = 0;
    for (const key in this.symptomsmama_form) {
      i++;
    }
    if (i === 0) {
      this.showQuestions = false;
      this.router.navigateByUrl('tabs/quest');
    } else {
      this.presentAlertConfirm().then();
    }
  }

  async presentIncompleteAlert(num: number) {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: `Hay ${num + 1} campos vacíos. ¿Desea enviar el formulario de todas formas?`,
      mode: 'ios',
      buttons: [
        {
          text: 'Revisar',
          role: 'cancel',
          cssClass: 'secondary',
        },
        {
          text: 'Enviar igualmente',
          handler: () => {
            this.enviarFormulario();
          }
        }
      ]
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
    this.showQuestions = false;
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
        },
        {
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
