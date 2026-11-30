import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import SwiperCore, { Autoplay, Keyboard, Pagination, Scrollbar, Zoom } from 'swiper';
import { ModalLegalComponent } from './modal-legal/modal-legal.component';
import { ModalPrivacidadComponent } from './modal-privacidad/modal-privacidad.component';   // CAMBIO 12.2
import { QuestService } from 'src/app/services/quest/quest.service';

import { PatientService } from 'src/app/services/patient/patient.service';
import { Patient } from 'src/app/redcap_interfaces/patient';
import { StorageService } from 'src/app/services/storage/storage.service';
import { SoporteService } from 'src/app/services/soporte/soporte.service';   // CAMBIO 23
import { GrupoCancerService } from 'src/app/services/grupo-cancer/grupo-cancer.service';   // CAMBIO 17
import { INFO_CANCER, INFO_POR_TIPO, InfoCancer } from 'src/app/const/info-cancer';      // CAMBIO 17



SwiperCore.use([Autoplay, Keyboard, Pagination, Scrollbar, Zoom]);

@Component({
  selector: 'app-information',
  templateUrl: './information.page.html',
  styleUrls: ['./information.page.scss'],
})
export class InformationPage implements OnInit {
  tipoPrimario: number = 0;
  public patient: Patient = {};
  private id: number;

  // CAMBIO 17: contenido según el grupo de cáncer (const/grupos-cancer.ts y const/info-cancer.ts)
  grupo: string;
  // CAMBIO 19: infoA = diapositiva 2 (la del grupo, o si no hay, la del tipo);
  // infoB = diapositiva 3 (la del tipo, solo si existen las dos)
  infoA: InfoCancer | null = null;
  infoB: InfoCancer | null = null;
  nombreCancer = 'cáncer';
  totalDiapositivas = 8;


  constructor(
    private modalCtrl: ModalController,
    private questSrvc: QuestService,
    private patientSrvc: PatientService,
    private storage: StorageService,
    private grupoSrvc: GrupoCancerService,   // CAMBIO 17
    public soporte: SoporteService   // CAMBIO 23
  ) {}

  // CAMBIO 17: número de diapositiva "x/total" sin escribirlo a mano.
  // Posiciones base: bienvenida=1, info del grupo=2, info del tipo=3, emociones=4, EVA=5,
  // medicación=6, seguimiento=7, resultados=8, mensajes=9, contacto=10.
  // Si falta la 2 o la 3, las siguientes se renumeran.
  num(pos: number): string {
    const n = pos - (pos > 2 && !this.infoA ? 1 : 0) - (pos > 3 && !this.infoB ? 1 : 0);   // CAMBIO 19
    return `${n}/${this.totalDiapositivas}`;
  }
  

  // ngOnInit() { 
  //   this.questSrvc.getStorage().then(() => {
  //     this.questSrvc.getPatientData().then((data) => {
  //       // Asignar el valor de tipoPrimario dinámicamente desde los datos del paciente
  //       this.tipoPrimario = Array.isArray(data) ? data[0].tipo_primario : data.tipo_primario;
  //     });
  //   });
  // }
  ngOnInit() {
    Promise.resolve(this.storage.getString('record_id')).then(id => {
      this.id = +id;
      this.patientSrvc.getPatient(this.id).subscribe(data => {
        this.patient = data[0];
        this.tipoPrimario = data[0].tipo_primario;
        // CAMBIO 17
        this.grupo = this.grupoSrvc.grupoDe(this.tipoPrimario);
        const infoGrupo = INFO_CANCER[this.grupoSrvc.configDe(this.tipoPrimario).info] || null;
        const infoTipo = INFO_POR_TIPO[Number(this.tipoPrimario)] || null;
        // CAMBIO 19: diapositiva 2: la del grupo si existe, y si no la del tipo. Diapositiva 3: la del tipo solo si hay las dos.
        this.infoA = infoGrupo || infoTipo;
        this.infoB = (infoGrupo && infoTipo) ? infoTipo : null;
        // nombre para los títulos: el del tipo si existe, si no el del grupo, si no 'cáncer'
        this.nombreCancer = this.grupoSrvc.nombreCancer(this.tipoPrimario);   // misma función que Dieta y Ejercicio
        this.totalDiapositivas = 10 - (this.infoA ? 0 : 1) - (this.infoB ? 0 : 1);
      });
    });
    
  }
  

  async openModalInfo() {

    const modal = await this.modalCtrl.create({
      component: ModalLegalComponent,
    });
    return await modal.present();
  }

  // CAMBIO 12.2: política de privacidad (separada de la información legal)
  async openModalPrivacidad() {
    const modal = await this.modalCtrl.create({ component: ModalPrivacidadComponent });
    return await modal.present();
  }
}
