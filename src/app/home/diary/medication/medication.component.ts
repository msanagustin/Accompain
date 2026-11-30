import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import * as moment from 'moment';

import { MEDICINES } from '../../../const/medicines';
import { MedicationOptions } from 'src/app/interfaces/medication-options';
import { MedicationForm } from '../../../interfaces/medication-form';
import { MedicationService } from 'src/app/services/medication/medication.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-medication',
  templateUrl: './medication.component.html',
  styleUrls: ['./medication.component.scss'],
})
export class MedicationComponent implements OnInit {
  
  todayDate;

  // bpi_form: Bpi = {}; //Objecto final con el cuestionario bpi

  medication_list: MedicationForm[]; //Array con todas las partes del cuerpo del JSON
  medication_form: MedicationForm[]; //Array con las medicinas que se han seleccionado

  // ====

  medicine_form: FormGroup; //Recoge los datos del formulario del html
  form: FormGroup; //Controla el formulario global de la página de medicación

  // Opciones de medicación para el selector
  medication: MedicationOptions[];
  units: number[];
  
  
  enviando = false;   // CAMBIO 9

  constructor(
    private modalCntrl: ModalController,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private medSrvc: MedicationService,
    private formBuilder: FormBuilder,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) {

    this.form = this.formBuilder.group({
      fecha_med: new FormControl(moment().format('YYYY-MM-DD'), [Validators.required])   // CAMBIO 21: hoy por defecto
    });

    this.medicine_form = this.formBuilder.group({
      med_id: new FormControl(null, [Validators.required]),
      med_name: new FormControl(null),
      units: new FormControl(null, [Validators.required]),
    });

    this.medication_form = [];

    this.todayDate = moment().format("YYYY-MM-DD");
  }

  ngOnInit() {
    this.medSrvc.getMedicationList().subscribe(data => {
      this.medication_list = data;
      this.medication = data; // ✅ SOLUCIÓN
      this.units = this.generateRange(1, 5);
      console.log(this.medication);
    });
  }

  pushMedForm(): void{
    var l = this.medication_form.length;

    // Mira la longitud del listado de medicamentos ya seleccionados para asiganr un id al nuevo.
    if (l == 0){
      var med_id = 0;
    } else {
      var med_id = this.medication_form[l-1].id + 1
    }

    // Rellenar los campos med_name y med_rv para enviar a REDCap (no se recogen directamente en el html)
    if (this.medicine_form.value.med_id == 11){
      var med_name: any = this.medicine_form.value.med_name;
    } else {
      var med_name: any = this.medication.find(m => m.id == this.medicine_form.value.med_id).name;
    }
    var med_rv = this.medication.find(m => m.id == this.medicine_form.value.med_id).redcap_value;
    
    var med: MedicationForm = {
      id: med_id,
      name: med_name,
      redcap_value: med_rv,
      units: this.medicine_form.value.units
    }

    // Si ya se ha introducido el medicamento seleccionado:
    if(this.medication_form.find(m => m.redcap_value == med_rv)){
      this.presentAlertRepeat();
    } else {
      this.medication_form.push(med);
      this.medicine_form.reset();
    }
  }
  
  postMedForm(): void {
    if(this.medication_form.length == 0){
      this.presentAlert();
    } else {
      var date = this.form.value.fecha_med;
      const date2 = moment(date).format('YYYY-MM-DD');
      this.form.value.fecha_med = date2;
      
      // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
      if (this.enviando) { return; }
      this.enviando = true;
      this.medSrvc.postMedForm(this.form.value.fecha_med, this.medication_form).then(() => {
        this.enviando = false;
        this.form.reset();
        this.medication_form = [];
        this.dismissModal();
        this.presentToast();
      }).catch(err => {
        this.enviando = false;
        console.error('Error al enviar medicación:', err);
        this.errorAlert.envioFallido(() => this.postMedForm(), 'No se han podido enviar los datos', err);
      });
    }
  }

  generateRange(min: number, max: number): number[] {
    return Array.from({ length: max - min + 1 }, (_, index) => min + index);
  }
  
  leaveModal(): void {
    if(this.medication_form.length == 0){
      this.dismissModal();
    } else {
      this.presentAlertConfirm();
    }
  }
  
  dismissModal(): void {
		this.modalCntrl.dismiss().then().catch();
  }

  async presentAlertDelete(med_delete) {

    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Eliminar medicación de rescate: '+this.medication_form[med_delete].name,
      message: '¿Desea eliminar este medicamento de la lista?',
      mode:'ios',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Eliminar',
          handler: () => {
            (this.medication_form).splice(med_delete,1);
          }
        }
      ]
    });

    await alert.present();
  }

  async presentAlert() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: 'Introducir fecha y algún medicamento',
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

  async presentAlertRepeat() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Medicamento repetido',
      message: 'Este medicamento ya ha sido añadido con anterioridad. Por favor, añada otro medicamento y/o envie el cuestionario',
      mode:'ios',
      buttons: [
        {
          text: 'Entendido',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            this.medicine_form.reset();
          }
        }
      ]
    });

    await alert.present();
  }

}
