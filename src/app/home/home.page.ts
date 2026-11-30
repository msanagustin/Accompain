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
import { SessionService } from '../services/session/session.service';
import { DraftService } from '../services/draft/draft.service';
import { QuestService } from '../services/quest/quest.service';
import { AvisosService } from '../services/avisos/avisos.service';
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
    private grupoSrvc: GrupoCancerService,   // CAMBIO 17.3
    private sessionSrvc: SessionService,   // CAMBIO 22
    private draftSrvc: DraftService,
    public questSrvc: QuestService,
    private avisosSrvc: AvisosService
  ) {
    this.segmentModel = "eva";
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
          this.cargarUltimoAcceso().then(() => this.postRegister());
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
    }
  }

  // CAMBIO 22: cada vez que se ve Inicio se actualiza lo que hay pendiente
  cargadoPendientes = false;
  ionViewWillEnter() {
    this.getMed(null);
    this.getEva(null);
    this.cargarPendientes();
  }

  async cargarPendientes(): Promise<void> {
    try {
      await this.questSrvc.actualizar();
      this.cargadoPendientes = true;
      this.avisosSrvc.reprogramar(this.questSrvc.periodos, this.questSrvc.indices, this.questSrvc.tipo_primario, this.questSrvc.getEnableInfo());
    } catch (err) {
      console.error('No se pudieron cargar los cuestionarios pendientes');
    }
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
}

  // Registra el inicio de sesión
  postRegister(): void {
    const n = this.num_registers + 1;
    this.dataSrvc.import([{
      record_id: this.id,
      redcap_repeat_instrument: 'seguimiento_inicio_de_sesin',
      redcap_repeat_instance: n,
      registro_accion: 0,
      fecha_inicio_sesion: moment().format('YYYY-MM-DD HH:mm:ss'),
      fecha_cerrar_sesion: '',
      seguimiento_inicio_de_sesin_complete: 2
    }]).subscribe(() => {
      this.num_registers = n;
      this.dataSrvc.import([{ record_id: this.id, num_registros: n }]).subscribe(() => {}, () => {});
    }, () => console.error('No se pudo registrar el inicio de sesión'));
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
    const hayBorrador = await this.draftSrvc.hayAlguno();   // al salir se borra todo lo guardado en el móvil
    const alert = await this.alertCntrl.create({
      header: 'Cerrar sesión',
      message: hayBorrador ? 'Tiene un cuestionario a medias. Si sale, se borrarán esas respuestas.' : '¿Quiere salir de la aplicación?',
      mode: 'ios',
      buttons: [
        { text: 'Quedarme', role: 'cancel' },
        { text: 'Salir', handler: () => { this.salir(); } }
      ]
    });
    await alert.present();
  }

  // CAMBIO 22: funciona también sin conexión (el cierre se registra en el siguiente inicio de sesión)
  private async salir(): Promise<void> {
    await this.abrirRueda('Cerrando sesión…');
    await this.runnerSrvc.borrarUsuario();   // CAMBIO 16: el segundo plano deja de consultar
    await this.sessionSrvc.salir(this.id);
    await this.cerrarRueda();
    // CAMBIO 21: se recarga la app entera, para que no quede en memoria nada de este paciente
    window.location.replace('/');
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
