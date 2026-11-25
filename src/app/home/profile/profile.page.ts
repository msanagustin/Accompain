import { Treatment } from '../../redcap_interfaces/treatment';
import { StorageService } from './../../services/storage/storage.service';
import { PatientService } from '../../services/patient/patient.service';
import { Component, OnInit } from '@angular/core';
import { Patient } from 'src/app/redcap_interfaces/patient';
import * as moment from 'moment';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {

  id: number;

  public patient: Patient;
  public treatment: Treatment;
  public med: string[];

  //public treated_parts: BodyOptions[];
  
  constructor(
    private patientSrvc: PatientService,
    private storage: StorageService,
    public loadingController: LoadingController
  ) { 
    this.patient = {};
    this.treatment = {};
    this.med = [];

    //this.treated_parts = [];
  }

  ngOnInit() {
    this.getStorage().then(data => {
      this.getPatient();
      this.getTreatment();
    }) 
  }

  async getStorage(){
      const data = await this.storage.getString('record_id');
      this.id = +data;
  }

  getPatient(){
    //Icono de carga de datos
    this.abrirRueda('Cargando datos..', { spinner: 'dots' });

    this.patientSrvc.getPatient(this.id).subscribe(data => {
      this.patient = data[0];
      
      var date = data[0].nacimiento;
      var date2 = moment(date, 'YYYY-MM-DD').format('DD-MM-YYYY');
      this.patient.nacimiento = date2;

      this.cerrarRueda();
    }, () => this.cerrarRueda());   // si falla, la rueda no se queda abierta
  }

  getTreatment(){
    this.patientSrvc.getTreatment(this.id).subscribe(data => {
      for(var key in data[0]){
        if(data[0][key] != '' && data[0][key] != 0){
          switch (key) {
            case "fecha_tratamiento":
              var date = data[0].fecha_tratamiento;
              var date2 = moment(date, 'YYYY-MM-DD').format('DD-MM-YYYY');
              this.treatment.fecha_tratamiento = date2;
              break;
            case "tratamiento":
              this.treatment.tratamiento = data[0].tratamiento;
              break;
            default:
              break;
          }
        }
      }
    });
  }

  // ===== Rueda de carga: se guarda la referencia y se cierra siempre con cerrarRueda() =====
  // (antes se cerraba con loadingController.dismiss() sin esperar a que apareciera, y si la
  //  respuesta llegaba muy rápido la rueda aparecía después y se quedaba encima de la pantalla)
  private loadingRef: HTMLIonLoadingElement = null;
  private ruedaCreandose: Promise<void> = null;

  private abrirRueda(mensaje: string, opciones: any = {}): Promise<void> {
    this.ruedaCreandose = (async () => {
      const loading = await this.loadingController.create({
        cssClass: 'my-custom-class',
        message: mensaje,
        mode: 'ios',
        ...opciones
      });
      this.loadingRef = loading;
      await loading.present();
    })();
    return this.ruedaCreandose;
  }

  private async cerrarRueda(): Promise<void> {
    try {
      if (this.ruedaCreandose) {
        await this.ruedaCreandose;   // si aún está apareciendo, se espera para poder cerrarla
      }
    } catch (e) {}
    this.ruedaCreandose = null;
    if (this.loadingRef) {
      const ref = this.loadingRef;
      this.loadingRef = null;
      try { await ref.dismiss(); } catch (e) {}
    }
  }
}
