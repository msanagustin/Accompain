import { Component, OnInit } from '@angular/core';
import { DatetimeService } from './../../services/datetime/datetime.service';
import { Qlqbr } from 'src/app/redcap_interfaces/qlqbr';
import { QlqbrService } from 'src/app/services/qlqbr/qlqbr.service';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { QuestService } from 'src/app/services/quest/quest.service';
import { DataService } from 'src/app/services/data/data.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-qlqbr',
  templateUrl: './qlqbr.page.html',
  styleUrls: ['./qlqbr.page.scss'],
})
export class QlqbrPage implements OnInit {
  
  qlqbr_questions: any[] = [];
  qlqbr_form: Qlqbr = {};
  // CAMBIO 2: evita enviar dos veces si se pulsa varias veces mientras se espera a REDCap
  enviando: boolean = false;

  constructor(
    private qlqbrSrvc: QlqbrService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private router: Router,
    private dataSrvc: DataService,
    private errorAlert: ErrorAlertService // CAMBIO 6
  ) {}

  ngOnInit() {
    this.qlqbrSrvc.getQlqbrQuestions().subscribe(data => {
      this.qlqbr_questions = data;
      console.log("Preguntas recibidas:", this.qlqbr_questions);
      
      let counter = 1;
      this.qlqbr_questions.forEach(q => {
        if (!q.condition) {
          q.displayNumber = counter;
          counter++;
        } else {
          q.displayNumber = null;
        }
      });
    });
  }

  shouldShowQuestion(qlqbr: any): boolean {
    if (!qlqbr.condition) {
      return true;
    }

    const preguntaBase = this.qlqbr_questions.find(q => q.id === qlqbr.condition.question_id);
    if (!preguntaBase) {
      return false;
    }

    const respuesta = this.qlqbr_form[preguntaBase.redcap_value];
    if (respuesta === undefined || respuesta === null) {
      return false;
    }

    return qlqbr.condition.valid_values.includes(respuesta);
  }

  postQlqbrForm(): void {
    const date = this.dateTimeSrvc.getCurrentDateTime();
    const date2 = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
    this.qlqbr_form.fecha_qlqbr = date2;

    const totalQuestions = this.qlqbr_questions.filter(q => !q.condition || this.shouldShowQuestion(q)).length;
    const answeredQuestions = Object.keys(this.qlqbr_form).filter(key => key !== 'fecha_qlqbr').length;

    if (answeredQuestions < totalQuestions) {
      const camposVacios = totalQuestions - answeredQuestions;
      this.presentIncompleteAlert(camposVacios);
    } else {
      this.enviarFormulario();
    }
  }

  // ===== CAMBIO 2 (inicio): solo se avisa de éxito si REDCap ha confirmado =====
  // ANTES: el .then se ejecutaba sin esperar a REDCap y el .catch solo escribía en consola.
  enviarFormulario(): void {
    if (this.enviando) {
      return;
    }
    this.enviando = true;

    this.qlqbrSrvc.postQlqbrForm(this.qlqbr_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(5);
      this.qlqbr_form = {};
      this.router.navigateByUrl("tabs/quest");
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error("❌ Error al enviar QLQBR:", err);
      // Se queda en el cuestionario con las respuestas intactas para poder reintentar
      this.errorAlert.envioFallido(() => this.enviarFormulario());   // CAMBIO 6
    });
  }

  async presentErrorToast() {
    const toast = await this.toastCntrl.create({
      message: 'No se han podido enviar sus respuestas. Revise la conexión e inténtelo de nuevo.',
      duration: 4000,
      mode: 'ios',
      color: "danger"
    });
    toast.present();
  }
  // ===== CAMBIO 2 (fin) =====

  leaveQuest(): void {
    let i = 0;
    for (const key in this.qlqbr_form) {
      if (this.qlqbr_form.hasOwnProperty(key)) {
        i++;
      }
    }
    if (i === 0) {
      this.router.navigateByUrl('tabs/quest');
    } else {
      this.presentAlertConfirm().then();
    }
  }

  async presentIncompleteAlert(num: number) {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: `Hay ${num} campos vacíos. ¿Desea enviar el formulario de todas formas?`,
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
