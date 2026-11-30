import { Component, OnInit } from '@angular/core';

import { Patient } from '../redcap_interfaces/patient';
import * as moment from 'moment';

import { StorageService } from './../services/storage/storage.service';
import { EvaService } from './../services/eva/eva.service';
import { MedicationService } from './../services/medication/medication.service';
import { PatientService } from '../services/patient/patient.service';

import { Eva } from '../redcap_interfaces/eva';
import { MedicationForm } from './../interfaces/medication-form';
import { MedicationOptions } from 'src/app/interfaces/medication-options';
import { MEDICINES } from '../const/medicines';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { AuthenticationService } from '../services/authentication/authentication.service';
import { DataService } from '../services/data/data.service';
import { Sesion } from '../redcap_interfaces/sesion';
import { RunnerService } from '../services/runner/runner.service';   // CAMBIO 16
import { GrupoCancerService } from '../services/grupo-cancer/grupo-cancer.service';   // CAMBIO 17.3

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss']
})
export class HomePage implements OnInit {

  id: number;

  public patient: Patient = {};
  // CAMBIO 17.3: tarjetas del menú según el grupo de cáncer (por defecto todas, para que se vea bien mientras carga)
  tarjetas: string[] = ['informacion', 'dieta_ejercicio', 'diario'];
  // public medication_forms: MedicationForm[] = [];
  // public last_medication_forms: MedicationForm[] = [];
  public medication_forms = [];
  public last_medication_forms = [];
  public eva_forms: Eva[] = [];
  public last_eva_forms: Eva[] = [];

  segmentModel: string;
  medicines: MedicationOptions[];

  todayDate: string;
  num_registers: number;
  ultimoAcceso: string = '';   // CAMBIO 12.1

  constructor(
    private patientSrvc: PatientService,
    private medSrvc: MedicationService,
    private evaSrvc: EvaService,
    private authSrvc: AuthenticationService,
    private dataSrvc: DataService,
    private router: Router,
    private storage: StorageService,
    private alertCntrl: AlertController,
    private loadingController: LoadingController,
    private runnerSrvc: RunnerService,   // CAMBIO 16
    private grupoSrvc: GrupoCancerService   // CAMBIO 17.3
  ) {
    this.segmentModel = "medicacion";
    this.medicines = MEDICINES;
    this.todayDate = moment().format("DD-MM-YYYY");
  }

  ngOnInit() {
      this.getStorage().then(data => {
        this.getMed(null);
        this.getEva(null);
        this.getPatient(null);
        this.authSrvc.getNumRegister(this.id).subscribe(data2 => {
          if (data2[0].num_registros === ''){
            this.num_registers= 0;
          }else{
            this.num_registers= +(data2[0].num_registros);
          }
          // CAMBIO 12.1: se lee el último acceso ANTES de registrar el actual
          this.cargarUltimoAcceso().then(() => this.postRegister(0));
        })
      })
  }

  // CAMBIO 12.1: fecha y hora del acceso anterior (de seguimiento_inicio_de_sesin)
  async cargarUltimoAcceso(): Promise<void> {
    try {
      const filas: any[] = await this.dataSrvc.exportAccesos(this.id).toPromise();
      const accesos = (filas || [])
        // CAMBIO 13.3: REDCap no devuelve 'redcap_repeat_instrument' cuando se pide solo 'forms',
        // así que no se filtra por él (exportAccesos ya pide solo seguimiento_inicio_de_sesin)
        .filter(f => String(f.registro_accion) === '0'
                  && f.fecha_inicio_sesion)
        .map(f => f.fecha_inicio_sesion as string)
        .sort();                       // 'YYYY-MM-DD HH:mm:ss' ordena bien como texto
      if (accesos.length > 0) {
        this.ultimoAcceso = moment(accesos[accesos.length - 1], 'YYYY-MM-DD HH:mm:ss')
                              .format('DD/MM/YYYY HH:mm');
      }
    } catch (e) {
      console.log('No se pudo cargar el último acceso', e);   // nunca bloquea la app
    }
  }

  ionViewWillEnter() {
    this.getMed(null);
    this.getEva(null);
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
}

async postRegister(action: number): Promise<void>{

  var start: string;
  var end: string
    
  if (action == 0){
    start = moment().format("YYYY-MM-DD HH:mm:ss");
    end = "";

    var data: Sesion[] = [];

    const elem: Sesion = {
      record_id: this.id,
      redcap_repeat_instrument: "seguimiento_inicio_de_sesin",
      redcap_repeat_instance: this.num_registers+1,
  
      registro_accion: action,
      fecha_inicio_sesion: start,
      fecha_cerrar_sesion: end,
      seguimiento_inicio_de_sesin_complete: 2
    };
    
    data.push(elem);
    
    this.dataSrvc.import(data).subscribe((res) => {
  
      var data_register = [
        {
          record_id: this.id,
          num_registros: this.num_registers+1
        }
      ];
  
      this.num_registers++;
      
      this.dataSrvc.import(data_register).subscribe((res) => {
      })
  
    })
  }else if (action == 1){
    start = "";
    end = moment().format("YYYY-MM-DD HH:mm:ss");

    var data: Sesion[] = [];

    const elem: Sesion = {
      record_id: this.id,
      redcap_repeat_instrument: "seguimiento_inicio_de_sesin",
      redcap_repeat_instance: this.num_registers+1,
  
      registro_accion: action,
      fecha_inicio_sesion: start,
      fecha_cerrar_sesion: end,
      seguimiento_inicio_de_sesin_complete: 2
    };
    
    data.push(elem);
    
    this.dataSrvc.import(data).subscribe((res) => {
  
      var data_register = [
        {
          record_id: this.id,
          num_registros: this.num_registers+1
        }
      ];
  
      this.num_registers++;
      
      this.dataSrvc.import(data_register).subscribe(async (res) => {
        await this.cerrarRueda();
        await this.runnerSrvc.borrarUsuario();   // CAMBIO 16: el segundo plano deja de consultar
        await this.storage.clear();
        // CAMBIO 21: se recarga la app entera. Los servicios guardan en memoria el paciente y sus contadores:
        // sin recargar, quien entrase después podía guardar sus respuestas en la ficha del anterior.
        window.location.replace('/');
      }, () => this.cerrarRueda())   // si falla, la rueda no se queda abierta
  
    }, () => this.cerrarRueda())
  }
}

  getPatient(event){
    this.patientSrvc.getPatient(this.id).subscribe(data => {
      this.patient = data[0];
      // CAMBIO 17.3: tarjetas según el grupo de cáncer (const/grupos-cancer.ts)
      this.tarjetas = this.grupoSrvc.configDe(this.patient.tipo_primario).tarjetas;
      if (event)
        event.target.complete();
    }, error => {
    if (event)
      event.target.complete();
    });
  }
  
  getMed(event) {
    this.medSrvc.getMedicine(this.id).subscribe(data => {
  
      this.medication_forms = [];
      this.last_medication_forms = [];
  
      for (let i = 0; i < data.length; i++) {
        const date = data[i].fecha_med;
        const date2 = moment(date, 'YYYY-MM-DD').format('DD-MM-YYYY');
  
        for (let key in data[i]) {
  
          if (key == "fecha_med" || key == "medicamentos_complete" || key == "nombre_otro" || key == "rescates") {
            continue;
          }
  
          if (key == "unidades_otro" && data[i][key] != 0 && data[i][key] != null) {
            const med_entry: any = {
              fecha_med: date2,
              name: data[i].nombre_otro,
              redcap_value: key,
              units: data[i][key]
            };
            this.medication_forms.push(med_entry);
          } else if (data[i][key] != 0 && data[i][key] != null) {
            let nombre = '';
            for (let j = 0; j < this.medicines.length; j++) {
              if (key == this.medicines[j].redcap_value) {
                nombre = this.medicines[j].name;
                break;
              }
            }
            const med_entry: any = {
              fecha_med: date2,
              name: nombre,
              redcap_value: key,
              units: data[i][key]
            };
            this.medication_forms.push(med_entry);
          }
        }
      }
  
      // Ordenar por fecha descendente
      this.medication_forms.sort((a, b) => {
        const dateA = new Date(a.fecha_med.split('-').reverse().join('-'));
        const dateB = new Date(b.fecha_med.split('-').reverse().join('-'));
        return dateB.getTime() - dateA.getTime();
      });
  
      // Mostrar todos (sin limitar a 30)
      this.last_medication_forms = this.medication_forms;
  
      if (event) event.target.complete();
  
    }, error => {
      if (event) event.target.complete();
    });
  }
  
  
  getEva(event) {
    this.evaSrvc.getEva(this.id).subscribe(data => {
  
      this.eva_forms = [];
      this.last_eva_forms = [];
  
      for (let i = 0; i < data.length; i++) {
        const date = data[i].fecha_eva;
        const date2 = moment(date, 'YYYY-MM-DD').format('DD-MM-YYYY');
  
        for (let key in data[i]) {
          if (key !== "fecha_eva" && key !== "eva_complete") {
            const eva_entry: Eva = {
              fecha_eva: date2,
              eva: data[i][key]
            };
            this.eva_forms.push(eva_entry);
          }
        }
      }
  
      //  ORDENAR por fecha descendente (de más reciente a más antigua)
      this.eva_forms.sort((a, b) => {
        const dateA = new Date(a.fecha_eva.split('-').reverse().join('-'));
        const dateB = new Date(b.fecha_eva.split('-').reverse().join('-'));
        return dateB.getTime() - dateA.getTime();
      });
  
      // Asignar los últimos N si hace falta, o todo
      this.last_eva_forms = this.eva_forms;
  
      if (event) {
        event.target.complete();
      }
    });
  }
  

  logout(){
    this.presentLeaveAlert().then(data => {});
  }

  async presentLeaveAlert() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Cerrar sesión',
      message: '¿Desea finalizar la sesión?',
      mode:'ios',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.abrirRueda('Cerrando sesión..');
            this.postRegister(1);
          }
        }
      ]
    });

    await alert.present();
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
