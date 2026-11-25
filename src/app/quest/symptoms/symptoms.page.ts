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

  categories = ['Dermatológico', 'Hematológico', 'Respiratorio', 'Ginecológico/Rep Femenino', 'Endocrino/Rep Masculino', 'Urinario', 'Gastrointestinal', 'General', 'Neurológico'];
  symptoms_questions = []; // Para almacenar todas las preguntas del JSON
  symptoms_form: Symptoms = {};
  showQuestions: boolean = false;
  selectedCategory: string = 'Síntomas';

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

  selectSymptom(category: string) {
    this.showQuestions = true;
    this.selectedCategory = category;
    this.symptomsSrvc.getSymptomsQuestionsByCategory(category).subscribe(data => {
      this.symptoms_questions = data;
      console.log(this.symptoms_questions);
    });
  }

  postSymptomsForm() {
    var date = this.dateTimeSrvc.getCurrentDateTime();
    var date2 = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
    this.symptoms_form.fecha_sintomas = date2;

    // Contar el número total de preguntas y subpreguntas
    let totalQuestions = 0;
    this.symptoms_questions.forEach(question => {
      totalQuestions++; // Cuenta la pregunta principal
      if (this.symptoms_form[question.redcap_value] == 1 && question.answers[1].properties) {
        totalQuestions += question.answers[1].properties.length; // Añade el número de subpreguntas si la respuesta es "Sí"
      }
    });

    // Contar el número de preguntas respondidas
    var answeredQuestions = Object.keys(this.symptoms_form).length;

    if (answeredQuestions < (totalQuestions+1)) {
      var camposVacios = totalQuestions - answeredQuestions;
      this.presentAlert(camposVacios);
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
      this.showQuestions = false;
      this.selectedCategory = 'Síntomas';
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar síntomas:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario());
    });
  }


  leaveQuest(): void{
    var i = 0;
    for(var key in this.symptoms_form){
      i++;
    }
    if(i == 0){
      this.showQuestions = false;
      this.selectedCategory = 'Síntomas';
      this.router.navigateByUrl('tabs/quest');
    } else {
      this.presentAlertConfirm().then(data => {});
    }
  }

  async presentAlert(num: number) {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: `Hay ${num+1} campos vacíos`,
      mode: 'ios',
      buttons: ['Vale']
    });

    await alert.present();
  }

  leaveQuest2() {
    this.alertCntrl.create({
      header: '¿Seguro que quieres salir del cuestionario?',
      message: 'Si sales, perderás todos tus progresos.',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.showQuestions = false;
            this.selectedCategory = 'Síntomas'; // Restablecer el título al valor inicial
            this.router.navigateByUrl('tabs/quest');
          }
        }
      ]
    }).then(alert => alert.present());
  }

  async presentToast() {
    const toast = await this.toastCntrl.create({
      message: 'Sus respuestas se han registrado correctamente.',
      duration: 2000,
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
