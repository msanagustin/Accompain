import { Component, OnInit } from '@angular/core';
import { DatetimeService } from '../../services/datetime/datetime.service';
import { Estetica } from 'src/app/redcap_interfaces/estetica';
import { EsteticaService } from 'src/app/services/estetica/estetica.service';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { QuestService } from 'src/app/services/quest/quest.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-estetica',
  templateUrl: './estetica.page.html',
  styleUrls: ['./estetica.page.scss'],
})
export class EsteticaPage implements OnInit {
  
  estetica_questions: any[] = [];
  estetica_form: Estetica = {};

  enviando = false;   // CAMBIO 9

  constructor(
    private esteticaSrvc: EsteticaService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private router: Router,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) {}

  ngOnInit() {
    this.esteticaSrvc.getEsteticaQuestions().subscribe(data => {
      this.estetica_questions = data;
      console.log("Preguntas recibidas:", this.estetica_questions);
      
      let counter = 1;
      this.estetica_questions.forEach(q => {
        if (!q.condition) {
          q.displayNumber = counter;
          counter++;
        } else {
          q.displayNumber = null;
        }
      });
    });
  }

  shouldShowQuestion(estetica: any): boolean {
    if (!estetica.condition) {
      return true;
    }

    const preguntaBase = this.estetica_questions.find(q => q.id === estetica.condition.question_id);
    if (!preguntaBase) {
      return false;
    }

    const respuesta = this.estetica_form[preguntaBase.redcap_value];
    if (respuesta === undefined || respuesta === null) {
      return false;
    }

    return estetica.condition.valid_values.includes(respuesta);
  }

  postEsteticaForm(): void {
    const date2 = this.dateTimeSrvc.getFechaRedcap();   // CAMBIO 21
    this.estetica_form.fecha_estetica = date2;

    let i = 0;
    for (const key in this.estetica_form) {
      if (this.estetica_form.hasOwnProperty(key)) {
        i++;
      }
    }

    const totalExpected = 11; // Ajusta este número si cambia el total de preguntas

    if (i < totalExpected) {
      const camposVacios = totalExpected - i;
      this.presentIncompleteAlert(camposVacios);
    } else {
      this.enviarFormulario();
    }
  }

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFormulario(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.esteticaSrvc.postEsteticaForm(this.estetica_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(7);   // CAMBIO 21: antes 2 (cerraba QLQ-C30)
      this.estetica_form = {};
      this.router.navigateByUrl("tabs/quest");
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar estética:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario(), undefined, err);
    });
  }

  leaveQuest(): void {
    let i = 0;
    for (const key in this.estetica_form) {
      if (this.estetica_form.hasOwnProperty(key)) {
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
