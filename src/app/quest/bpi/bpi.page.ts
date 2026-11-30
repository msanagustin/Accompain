import { Component, ElementRef, Injector, QueryList, Renderer2, ViewChildren } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { BpiService } from './../../services/bpi/bpi.service';
import { BodyForm } from 'src/app/interfaces/body-form';
import { BodyImageComponent } from './body-image/body-image.component';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase). Aquí queda solo el mapa del cuerpo.
@Component({
  selector: 'app-bpi',
  templateUrl: './bpi.page.html',
  styleUrls: ['./bpi.page.scss'],
})
export class BpiPage extends CuestionarioBase {

  clave = 'bpi';
  numero = 1;
  titulo = 'Historia de dolor';
  campoFecha = 'fecha_bpi';

  @ViewChildren('body_part') body_part: QueryList<ElementRef>;
  private colorPalette: string[] = ['white','#60cd34','#327219','#e7bf42','#c5602d','red'];

  body_parts: BodyForm[] = [];
  body_form: BodyForm[] = [];   // zonas que se han marcado
  // Quien no tiene dolor en ninguna zona puede decirlo (antes no podía enviar el cuestionario)
  sinDolor = false;
  private selected_part;

  constructor(inj: Injector, private bpiSrvc: BpiService, private renderer: Renderer2, private modalCtrl: ModalController) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.bpiSrvc.getBpiQuestions();
  }

  protected preparar(preguntas: any[]): void {
    const mapa = preguntas.find(q => q.body_parts);
    mapa.tipo = 'cuerpo';
    this.body_parts = JSON.parse(JSON.stringify(mapa.body_parts));
    this.body_parts.forEach(p => { p.selected = false; p.pain = 0; });
  }

  protected publicar(datos: any): Promise<void> {
    return this.bpiSrvc.postBpiForm(datos, this.body_form);
  }

  protected extraBorrador(): any {
    return { zonas: this.body_form.map(z => ({ id: z.id, pain: z.pain })), sinDolor: this.sinDolor };
  }

  protected hayExtra(): boolean {
    return this.body_form.length > 0 || this.sinDolor;
  }

  protected restaurarExtra(extra: any): void {
    if (!extra) { return; }
    this.sinDolor = !!extra.sinDolor;
    (extra.zonas || []).forEach((z: any) => {
      const p = this.body_parts.find(x => x.id === z.id);
      if (p) { p.selected = true; p.pain = z.pain; this.body_form.push(p); }
    });
    setTimeout(() => this.rendererInit(), 300);
  }

  marcarSinDolor(): void {
    this.sinDolor = !this.sinDolor;
    if (this.sinDolor) {
      this.body_parts.forEach(p => { p.selected = false; p.pain = 0; });
      this.body_form = [];
      this.rendererInit();
    }
    this.alCambiar(this.indice);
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
          this.sinDolor = false;
          this.alCambiar(this.indice);
        }
      })
    } else {
      this.body_parts[selected_part_index].selected = !this.body_parts[selected_part_index].selected
      this.body_parts[selected_part_index].pain = 0
      this.renderer.setStyle(this.selected_part,'opacity','0');
      this.body_form = this.body_form.filter(e => e.id != selected_part_id);
      this.alCambiar(this.indice);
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
      if (result && result.data) {
        this.body_form = result.data.body_form_spot;
        this.body_parts = result.data.body_parts_spot;
        this.sinDolor = this.sinDolor && this.body_form.length === 0;
        this.rendererInit();
        this.alCambiar(this.indice);
      }
    });
  }
}
