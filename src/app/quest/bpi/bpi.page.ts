// import { FormControl, FormGroup } from '@angular/forms';
import { Component, ElementRef, OnInit, QueryList, Renderer2, ViewChildren } from '@angular/core';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { DatetimeService } from './../../services/datetime/datetime.service';

import { QuestService } from 'src/app/services/quest/quest.service';
import { BpiService } from './../../services/bpi/bpi.service';
import { Bpi } from 'src/app/redcap_interfaces/bpi';
import { BodyForm } from 'src/app/interfaces/body-form';
import { BodyImageComponent } from './body-image/body-image.component';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';


@Component({
  selector: 'app-bpi',
  templateUrl: './bpi.page.html',
  styleUrls: ['./bpi.page.scss'],
})
export class BpiPage implements OnInit {

  @ViewChildren('body_part') body_part: QueryList<ElementRef>;
  private colorPalette: string[] = ['white','#60cd34','#327219','#e7bf42','#c5602d','red'];

  bpi_questions;
  bpi_form: Bpi = {}; //Objecto final con el cuestionario bpi

  body_parts: BodyForm[];
  body_form: BodyForm[]; //Array con las partes que se han pinchado en la imagen  
  
  private selected_part;

  enviando = false;   // CAMBIO 9

  constructor(
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private bpiSrvc: BpiService,
    private questSrvc: QuestService,
    private dateTimeSrvc: DatetimeService,
    private router: Router,
    private renderer: Renderer2,
    private modalCtrl: ModalController,
    private errorAlert: ErrorAlertService   // CAMBIO 9
  ) {
    this.body_form = [];
  }

  ngOnInit() {
    this.bpiSrvc.getBpiQuestions().subscribe(data => {
      this.bpi_questions = data

      this.body_parts = JSON.parse(JSON.stringify(data[1]['body_parts']));
      this.body_parts.forEach(item => {
        item.selected = false;
        item.pain = 0;
      });
    });
  }

  ionViewWillEnter() {
    this.rendererInit();
  }
	
  ionViewDidEnter(){
    this.bpi_form.dolor_maximo = -1;
    this.bpi_form.dolor_minimo = -1;
    this.bpi_form.dolor_medio = -1;
    this.bpi_form.dolor_actual = -1;
    this.bpi_form.alivio_medicacion = -1;
    this.bpi_form.interferencia_actividad = -1;
    this.bpi_form.interferencia_estado_animo = -1;
    this.bpi_form.interferencia_caminar = -1;
    this.bpi_form.interferencia_trabajo = -1;
    this.bpi_form.interferencia_relaciones = -1;
    this.bpi_form.interferencia_sueno = -1;
    this.bpi_form.interferencia_diversion = -1;
  }

  rendererInit(){
    this.body_part.forEach(element => {
      const bodypart = element.nativeElement;
      this.renderer.setStyle(bodypart,'opacity','0')
    });

    for (const bp of this.body_form) {
      //Obtenemos el elemento
      const id = bp.id;
      const color = bp.pain;
      const marker = this.body_part.filter((place) => place.nativeElement.getAttribute('id') === id);
      this.selected_part = marker[0].nativeElement;
      //Aplicamos opacidad y color
      this.renderer.setStyle(this.selected_part,'opacity','1');
      this.renderer.setAttribute(this.selected_part,'fill',this.colorPalette[color]);
    }
  }

  pressBodyPart(selected_part_id: string) {
    //Guarda la info de la zona pulsada
    const marker = this.body_part.filter((place) => place.nativeElement.getAttribute('id') === selected_part_id);
    this.selected_part = marker[0].nativeElement;
    
    const selected_part_index = this.body_parts.findIndex((obj => obj.id == selected_part_id));
    
    if(this.body_parts[selected_part_index].selected == false){
      this.presentPainAlert(selected_part_index).then(value => {
        if (value !== null) {
          this.body_parts[selected_part_index].selected = !this.body_parts[selected_part_index].selected
          this.body_parts[selected_part_index].pain = Number(value)
          this.renderer.setStyle(this.selected_part,'opacity','1');
          this.body_form.push(this.body_parts[selected_part_index])
        }
      })
    } else {
      this.body_parts[selected_part_index].selected = !this.body_parts[selected_part_index].selected
      this.body_parts[selected_part_index].pain = 0
      this.renderer.setStyle(this.selected_part,'opacity','0');
      this.body_form = this.body_form.filter(e => e.id != selected_part_id);
    }
  }

  // Cuestionario de bpi
  postBpiForm(): void {

    var date = this.dateTimeSrvc.getCurrentDateTime()
    var date2 = date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate();
    this.bpi_form.fecha_bpi = date2;

    var i = 0;
    for(var key in this.bpi_form){
      if(key.startsWith('alivio') || key.startsWith('interferencia') || key.startsWith('dolor')){
        if (this.bpi_form[key] >= 0 && this.bpi_form[key] <= 10){
          i++;
        }
      }

    }
    if (this.body_form.length > 0){
      i++;
    }
    if(i < 14 || this.body_form.length == 0){
      var emptyFields = 14 - i;
      this.presentEmptyAlert(emptyFields);
    } else {      
      this.enviarFormulario();
    }
	}

  // CAMBIO 9: confirmar con REDCap antes de dar el envío por bueno
  enviarFormulario(): void {
    if (this.enviando) { return; }
    this.enviando = true;

    this.bpiSrvc.postBpiForm(this.bpi_form, this.body_form).then(() => {
      this.enviando = false;
      this.questSrvc.blockQuest(1);
      this.bpi_form = {};
      this.body_form = [];
      this.router.navigateByUrl('tabs/quest');
      this.presentToast();
    }).catch(err => {
      this.enviando = false;
      console.error('Error al enviar BPI:', err);
      this.errorAlert.envioFallido(() => this.enviarFormulario());
    });
  }

  async presentPainAlert(index: number): Promise<string | null> {
    return new Promise(async (resolve) => {
      const alert = await this.alertCntrl.create({
        cssClass: 'my-custom-class',
        header: this.body_parts[index].name + ': evalúe su grado de dolor',
        mode:'ios',
        inputs: [{
          name: 'radio1',
          type: 'radio',
          label: '1: Moderado',
          value: '1',
          handler: (value) => {selectedValue: value},
          checked: true
        },{
          name: 'radio2',
          type: 'radio',
          label: '2: Moderado alto',
          value: '2',
          handler: (value) => {selectedValue: value},
        },{
          name: 'radio3',
          type: 'radio',
          label: '3: Fuerte',
          value: '3',
          handler: (value) => {selectedValue: value},
        },{
          name: 'radio4',
          type: 'radio',
          label: '4: Muy fuerte',
          value: '4',
          handler: (value) => {selectedValue: value},
        },{
          name: 'radio5',
          type: 'radio',
          label: '5: Insoportable',
          value: '5',
          handler: (value) => {selectedValue: value},
        }],
        buttons: [{
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            this.renderer.setStyle(this.selected_part,'opacity','0');
            resolve(null);
          }
        },{
          text: 'Confirmar',
          handler: (data) => {
            this.renderer.setAttribute(this.selected_part,'fill',this.colorPalette[data]);
            resolve(data);
          }
        }]
      });
      await alert.present();
    })
  }

  //Ampliar la imagen del cuerpo
  async openBodyModal() {
    const modal = await this.modalCtrl.create({
      component: BodyImageComponent,
      componentProps: {
        body_form_spot: this.body_form,
        body_parts_spot: this.body_parts
      }
    });
    await modal.present();

    modal.onDidDismiss().then((result) => {
      if (result !== undefined) {
        this.body_form = result.data.body_form_spot;
        this.body_parts = result.data.body_parts_spot;
        this.rendererInit();
      }
    });
  }

  leaveQuest(): void{ 
    var i = 0;
    var c = 0
    for(var key in this.bpi_form){
      if(this.bpi_form[key] == 0){
        c++;
      }
      i++;
    }
    
    if(i == 12 && c == 12 && this.body_form.length == 0){
      this.router.navigateByUrl('tabs/quest')
    } else {
      this.presentLeaveAlert().then(data => {});
    }
  }

  async presentEmptyAlert(num) {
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

  async presentLeaveAlert() {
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
            this.body_form = [];
          }
        }
      ]
    });
    await alert.present();
  }

  
}
