import { Component, ElementRef, Input, OnInit, QueryList, Renderer2, ViewChildren } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { BodyForm } from 'src/app/interfaces/body-form';
import { BpiService } from 'src/app/services/bpi/bpi.service';

@Component({
  selector: 'app-body-image',
  templateUrl: './body-image.component.html',
  styleUrls: ['./body-image.component.scss'],
})
export class BodyImageComponent implements OnInit {

  @Input() body_form_spot: any[];
  @Input() body_parts_spot: any[];
  @ViewChildren('body_part') body_part: QueryList<ElementRef>;
  private colorPalette: string[] = ['white','#60cd34','#327219','#e7bf42','#c5602d','red'];

  body_parts: BodyForm[];
  body_form: BodyForm[]; //Array con las partes que se han pinchado en la imagen

  private selected_part;
  
  segmentModel: string;

  constructor(
    private bpiSrvc: BpiService,
    private modalCtrl: ModalController,
    private renderer: Renderer2,
    private alertCntrl: AlertController
  ){  
    this.segmentModel = "anterior";
    this.body_form = [];
    this.body_parts = [];
  }

  ngOnInit() {
    this.body_form = this.body_form_spot;
    this.body_parts = this.body_parts_spot;
  }

  ionViewWillEnter() {
    this.rendererInit();
  }

  ngAfterViewChecked() {
    // This code will run when the element is loaded and view is initialized.
    this.rendererInit();
  }

  rendererInit(){
    this.body_part.forEach((element, index) => {
      const bodypart = element.nativeElement
      this.renderer.setStyle(bodypart,'opacity','0')
    });

    for (const bp of this.body_form) {
      //Obtenemos el elemento
      const id = bp.id;
      const color = bp.pain;
      const marker = this.body_part.filter((place) => place.nativeElement.getAttribute('id') === id);

      this.selected_part = marker[0].nativeElement;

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

  async presentAlertConfirm() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Confirmación',
      message: 'Si sale se perderán todos los datos. ¿Desea salir sin guardar los cambios?',
      mode:'ios',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.modalCtrl.dismiss({
              body_form_spot: this.body_form,
              body_parts_spot: this.body_parts
            });
          }
        }]
    });
    await alert.present();
  }

  //Salir del modal sin guardar los cambios
  leaveModal() {
    if(this.body_form.length == 0){
      this.modalCtrl.dismiss({
        body_form_spot: this.body_form,
        body_parts_spot: this.body_parts
      });
    } else {
      this.presentAlertConfirm();
    }
  }

  //Salir del modal con cambios
  saveModal() {
    this.modalCtrl.dismiss({
      body_form_spot: this.body_form,
      body_parts_spot: this.body_parts
    });
  }
}
