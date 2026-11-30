import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { QuestControl } from 'src/app/interfaces/quest-control';
import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { PatientService } from '../patient/patient.service';
import { GrupoCancerService } from '../grupo-cancer/grupo-cancer.service';   // CAMBIO 21
import { CuestionarioId } from 'src/app/const/grupos-cancer';
import { BehaviorSubject } from 'rxjs';
import { estaAbierto, indiceRelevante } from 'src/app/shared/calendario';   // CAMBIO 22
import { MODULOS_EORTC } from 'src/app/shared/eortc/modulos-eortc';
import { StorageService } from '../storage/storage.service';
import { Patient } from 'src/app/redcap_interfaces/patient'; //yo

export interface TarjetaCuestionario {
  numero: number; titulo: string; nombre: string; sigla: string; minutos: number; ruta: string;
  abierto: boolean; cuenta: boolean; proxima: string; texto: string;
}

@Injectable({
  providedIn: 'root'
})
export class QuestService {

  id: number;
  todayDate: string;
  startDate: Date;
  tipo_primario: number;

  numBPI: number; //RedCap
  numQLQ: number; //RedCap
  numSymp: number; //RedCap
  numMC: number; //RedCap
  numQLQbr: number; //RedCap
  numSympmama: number; //RedCap
  numEstetica: number;
  numFeedback: number;
  numModulo: number;   // CAMBIO 20: módulo EORTC específico (num_modulo)

  control_enable: string = 'undefined';
  //control_feedback: string;

  isenabledBPI =false; //Guardar estas variables en RedCap para poder habilitarlas
  isenabledQLQ =false;
  isenabledSymp =false;
  isenabledMC =false;
  isenabledQLQbr =false;
  isenabledSympmama =false;
  isenabledEstetica =false;
  isenabledFeedback =false;
  isenabledModulo =false;   // CAMBIO 20
  // CAMBIO 20: solo se envía control_modulo si el campo ya existe en REDCap
  // (si se envía un campo que no existe, REDCap rechaza TODO el import de control_cuestionarios)
  private hayControlModulo = false;

  periodos: string[] = [];
  patient: Patient; // Variable para almacenar los datos del paciente, incluyendo `tipo_primario`

  //Variable de control (False="0" / True="1")
  control: string;

  constructor(
    private patientSrvc: PatientService,
    private storage: StorageService,
    private authSrvc: AuthenticationService,
    private dataSrvc: DataService,
    private grupoSrvc: GrupoCancerService) {   // CAMBIO 21 
      this.getStorage().then(data => {})
      this.todayDate = moment().format('DD-MM-YYYY');
    }

//intentamos sacar datos del paciente
async getPatientData(): Promise<any> {
    // Asegúrate de cargar el ID del paciente si no está definido
  if (!this.id) {                   //20-11
    await this.getStorage();
  }
  return new Promise((resolve, reject) => {
    if (!this.id) {                        //20-11
      console.error("ID del paciente no definido antes de la llamada.");
      reject("ID del paciente no definido.");
      return;
    }
    this.patientSrvc.getPatient(this.id).subscribe(
      (patientData) => {

        // Comprueba si `patientData` es un array y accede al campo según su estructura
        // if (Array.isArray(patientData) && patientData.length > 0 && patientData[0].tipo_primario !== undefined) {
        //   // Si `patientData` es un array y contiene `tipo_primario`
        //   this.primario = patientData[0].tipo_primario;
        //   resolve(patientData); // Retorna los datos del paciente
        // } else {
        //   console.error("Estructura de patientData inesperada o vacía:", patientData);
        //   reject(new Error("Datos del paciente no disponibles o mal estructurados.")); // Rechaza la promesa con un mensaje de error
        // }
        
        
        if (Array.isArray(patientData) && patientData[0]?.tipo_primario !== undefined) {
          this.tipo_primario = patientData[0].tipo_primario;
          resolve(patientData);
        } else {
          console.error("Estructura de patientData inesperada o vacía:", patientData);
          reject("Datos del paciente no disponibles o mal estructurados.");
        }
      },
      (error) => {
        console.error("Error al obtener los datos del paciente:", error);
        reject(error);
      }
      //   if (Array.isArray(patientData) && patientData.length > 0 && patientData[0]?.tipo_primario !== undefined) {
      //     const tipoPrimario = patientData[0]?.tipo_primario;
      //     if (tipoPrimario !== undefined) {
      //       this.primario = tipoPrimario;
      //       resolve(patientData);
      //     } else {
      //       console.error("El campo 'tipo_primario' no está definido en los datos del paciente.");
      //       reject(new Error("Campo 'tipo_primario' no disponible."));
      //     }
      //   } else {
      //     console.error("Estructura de patientData inesperada o vacía:", patientData);
      //     reject(new Error("Datos del paciente no disponibles o mal estructurados."));
      //   }
        
      // },

      //   this.primario = patientData.tipo_primario; // Asigna tipo_primario a this.primario
      //   resolve(patientData); // Retorna los datos del paciente
      // },
      // (error) => {
      //   console.error("Error al obtener los datos del paciente:", error);
      //   reject(error); // Maneja el error
      // }
    );
  });
}

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  // getNumQuest(){
  //   const numQuestArray = [this.numBPI,this.numQLQ,this.numSymp,this.numMC, this.numQLQbr]
  //   return numQuestArray;
  // }
  getNumQuest() {
    // Asegúrate de que los valores numéricos estén inicializados, por ejemplo, en 0 si están indefinidos
    const numQuestArray = [
      this.numBPI ?? 0,
      this.numQLQ ?? 0,
      this.numSymp ?? 0,
      this.numMC ?? 0,
      this.numQLQbr ?? 0,
      this.numSympmama ?? 0,
      this.numEstetica ?? 0,
      this.numFeedback ?? 0,
      this.numModulo ?? 0,   // CAMBIO 20: índice 8

    ];
    return numQuestArray;
  }
  

  getEnableInfo() {
    const datos = [this.isenabledBPI,this.isenabledQLQ,this.isenabledSymp,this.isenabledMC, this.isenabledQLQbr,this.isenabledSympmama, this.isenabledEstetica, this.isenabledFeedback, this.isenabledModulo];   // CAMBIO 20: índice 8
    return datos;
  }

  // CAMBIO 21: última escritura de los controles. Se espera antes de volver a leerlos, para que
  // un cuestionario recién enviado no aparezca otra vez como disponible.
  private escritura: Promise<any> = Promise.resolve();
  private manual = false;

  async getEnableState(): Promise<any> {
    await this.escritura;
    const data: any[] = await this.patientSrvc.getControlQuest(this.id).toPromise();
    const c = Array.isArray(data) ? data[0] : null;
    if (!c) {
      return null;   // sin ficha de control: se quedan las fechas
    }
    this.control_enable = c.control_manual;
    this.hayControlModulo = c.control_modulo !== undefined;
    // Solo hay control manual si el médico lo ha marcado. Vacío = manda el calendario.
    this.manual = c.control_manual !== undefined && c.control_manual !== '' && c.control_manual !== '0';

    if (this.manual) {
      // Abierto solo si vale '1' (antes un campo vacío contaba como abierto)
      this.isenabledBPI = c.control_bpi === '1';
      this.isenabledQLQ = c.control_qlq === '1';
      this.isenabledSymp = c.control_sintomas === '1';
      this.isenabledMC = c.control_mini_cog === '1';
      this.isenabledQLQbr = c.control_qlqbr === '1';
      this.isenabledSympmama = c.control_sintomasmama === '1';
      this.isenabledEstetica = c.control_estetica === '1';
      if (this.hayControlModulo) {
        this.isenabledModulo = c.control_modulo === '1';
      }
    }
    // Usabilidad no tiene calendario ni contador en REDCap: la abre siempre su propio control
    this.isenabledFeedback = c.control_feedback === '1';
    return null;
  }

  // Guarda en REDCap el estado de los cuestionarios (modo calendario).
  // En control manual no se escribe: se pisaría lo que el médico haya cambiado mientras tanto.
  postEnableState(): void {
    if (this.control_enable === 'undefined' || this.manual) {
      return;
    }
    const v = (abierto: boolean) => abierto ? '1' : '0';
    const mensaje: QuestControl = {
      record_id: this.id,
      control_bpi: v(this.isenabledBPI),
      control_qlq: v(this.isenabledQLQ),
      control_sintomas: v(this.isenabledSymp),
      control_mini_cog: v(this.isenabledMC),
      control_qlqbr: v(this.isenabledQLQbr),
      control_sintomasmama: v(this.isenabledSympmama),
      control_estetica: v(this.isenabledEstetica),
      control_cuestionarios_complete: '2'
    };
    if (this.hayControlModulo) {
      mensaje.control_modulo = v(this.isenabledModulo);   // CAMBIO 20
    }
    this.escribirControl(mensaje);
  }

  // Las escrituras van en fila, una detrás de otra
  private escribirControl(mensaje: QuestControl): void {
    this.escritura = this.escritura
      .then(() => this.dataSrvc.import([mensaje]).toPromise())
      .catch(err => console.error('No se pudo guardar el control de cuestionarios:', err));
  }

  // Cierra el cuestionario recién enviado (1 BPI, 2 QLQ, 3 Síntomas, 4 Mini-Cog, 5 QLQ-BR23,
  // 6 Síntomas mama, 7 Estética, 8 Usabilidad, 9 módulo EORTC)
  blockQuest(quest: number){
    const campos: { [n: number]: [string, keyof QuestControl] } = {
      1: ['isenabledBPI', 'control_bpi'],
      2: ['isenabledQLQ', 'control_qlq'],
      3: ['isenabledSymp', 'control_sintomas'],
      4: ['isenabledMC', 'control_mini_cog'],
      5: ['isenabledQLQbr', 'control_qlqbr'],
      6: ['isenabledSympmama', 'control_sintomasmama'],
      7: ['isenabledEstetica', 'control_estetica'],
      8: ['isenabledFeedback', 'control_feedback'],
      9: ['isenabledModulo', 'control_modulo']
    };
    const campo = campos[quest];
    if (!campo) {
      return;
    }
    (this as any)[campo[0]] = false;

    // CAMBIO 21: se guarda ya en REDCap, y SOLO el campo de este cuestionario
    if (this.control_enable === 'undefined' || (quest === 9 && !this.hayControlModulo)) {
      return;
    }
    const mensaje: any = { record_id: this.id, control_cuestionarios_complete: '2' };
    mensaje[campo[1]] = '0';
    this.escribirControl(mensaje);
  }

  //Sacamos la fecha de inicio de tratamiento
  getQuestData(){
    return new Promise <any>((resolve, reject) =>{
      //Información de Fecha de inicio o 'Baseline Date'
      this.patientSrvc.getPatient(this.id).subscribe(data => {
        if (data !== undefined){
          if (data[0].length !== 0) {
            const date = data[0].fecha_base; // '2025-04-15'
            this.startDate = moment(date, 'YYYY-MM-DD').toDate(); // ✅ fecha correcta

            //22/10 pablo
            //var primario_aux = data[0].tipo_primario;
            //this.primario = new primario_aux;
            //this.startDate = new Date(date2);
          }
        }

        //Información de Número de cuestionarios realizados
        this.authSrvc.getUser(this.id).subscribe(async data => {
          if (data !== undefined){
            if (data[0].length !== 0) {
              if (data[0].num_bpi === '') {
                this.numBPI = 0;
              } else {
                this.numBPI = +(data[0].num_bpi);
              }

              if (data[0].num_qlq === '') {
                this.numQLQ = 0;
              } else {
                this.numQLQ = +(data[0].num_qlq);
              }

              if (data[0].num_sintomas === '') {
                this.numSymp = 0;
              } else {
                this.numSymp = +data[0].num_sintomas;
              }

              if (data[0].num_mc === '') {
                this.numMC = 0;
              } else {
                this.numMC = +data[0].num_mc;
              }
              
              if (data[0].num_qlqbr === '') {
                this.numQLQbr = 0;
              } else {
                this.numQLQbr = +(data[0].num_qlqbr);
              }
              if (data[0].num_sintomasmama === '') {
                this.numSympmama = 0;
              } else {
                this.numSympmama = +data[0].num_sintomasmama;
              }
              if (data[0].num_estetica === '') {
                this.numEstetica = 0;
              } else {
                this.numEstetica = +data[0].num_estetica;
              }
              if (!data[0].num_feedback) {   // CAMBIO 21: el campo no existe en REDCap
                this.numFeedback = 0;
              } else {
                this.numFeedback = +data[0].num_feedback;
              }
              // CAMBIO 20 (si el campo aún no existe en REDCap llega undefined -> 0)
              if (data[0].num_modulo === '' || data[0].num_modulo === undefined) {
                this.numModulo = 0;
              } else {
                this.numModulo = +data[0].num_modulo;
              }

            }
          }

          const dates = this.fechas();
          resolve(dates);
        }, reject);
    }, reject);
  });
  }

  fechas(){
    //Inicializamos el array "Periodo"
    this.periodos = []

    //Periodo 1: 2 semanas
      const date1 = new Date(this.startDate);
      date1.setDate(date1.getDate() + 14);
      const datePipe1: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe1.transform(date1, 'dd/MM/yyyy'));

    //Periodo 2: 4 semanas
      const date2 = new Date(this.startDate);
      date2.setDate(date2.getDate() + 28);
      const datePipe2: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe2.transform(date2, 'dd/MM/yyyy'));
    
    //Periodo 3: 6 semanas
      const date3= new Date(this.startDate);
      date3.setDate(date3.getDate() + 42);
      const datePipe3: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe3.transform(date3, 'dd/MM/yyyy'));

    //Periodo 4: 8 semanas
      const date4 = new Date(this.startDate);
      date4.setDate(date4.getDate() + 56);
      const datePipe4: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe4.transform(date4, 'dd/MM/yyyy'));
      

    //Periodo 5: 3 meses
      const date5 = new Date(this.startDate);
      date5.setMonth(date5.getMonth() + 3);
      const datePipe5: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe5.transform(date5, 'dd/MM/yyyy'));

    //Periodo 6: 6 meses
      const date6 = new Date(this.startDate);
      date6.setMonth(date6.getMonth() + 6);
      const datePipe6: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe6.transform(date6, 'dd/MM/yyyy'));

    //Periodo 7: 12 meses (1 año)
      const date7 = new Date(this.startDate);
      date7.setMonth(date7.getMonth() + 12);
      const datePipe7: DatePipe = new DatePipe('en-US');
      this.periodos.push(datePipe7.transform(date7, 'dd/MM/yyyy'));

      return this.periodos;
    }
    
    // CAMBIO 22: abre lo que toca hoy según el calendario (reglas en shared/calendario.ts).
    async enable(): Promise<any> {
      const hoy = moment().startOf('day');
      const toca = (hechos: number, campo: string | null) => estaAbierto(this.periodos, hoy, hechos || 0, campo ? (this.fechasHechas[campo] || []) : []);
      this.isenabledBPI = toca(this.numBPI, 'fecha_bpi');
      this.isenabledQLQ = toca(this.numQLQ, 'fecha_qlq');
      this.isenabledSymp = toca(this.numSymp, 'fecha_sintomas');
      this.isenabledSympmama = toca(this.numSympmama, 'fecha_sintomas_mama');
      this.isenabledMC = toca(this.numMC, null);
      this.isenabledQLQbr = toca(this.numQLQbr, 'fecha_qlqbr');
      this.isenabledEstetica = toca(this.numEstetica, 'fecha_estetica');
      const mod = this.grupoSrvc.moduloEortc(this.tipo_primario);
      this.isenabledModulo = !!mod && toca(this.numModulo, 'fecha_' + mod.toLowerCase());
    }

    // Fechas en que ya hizo cada cuestionario. Si falla, se sigue solo con los contadores.
    private fechasHechas: { [campo: string]: string[] } = {};
    private async cargarFechas(): Promise<void> {
      const mod = this.grupoSrvc.moduloEortc(this.tipo_primario);
      const campos = ['fecha_bpi', 'fecha_qlq', 'fecha_sintomas', 'fecha_sintomas_mama', 'fecha_qlqbr', 'fecha_estetica']
        .concat(mod ? ['fecha_' + mod.toLowerCase()] : []);
      this.fechasHechas = {};
      try {
        const filas = await this.dataSrvc.exportCampos(this.id, campos).toPromise();
        (filas || []).forEach(fila => campos.forEach(c => {
          if (fila[c]) { (this.fechasHechas[c] = this.fechasHechas[c] || []).push(fila[c]); }
        }));
        if (mod) {   // el módulo se cuenta por sus propios registros, no con el contador compartido
          this.numModulo = (this.fechasHechas['fecha_' + mod.toLowerCase()] || []).length;
        }
      } catch (err) {
        console.error('No se pudieron leer las fechas de los cuestionarios');
      }
    }

    // ---------- Estado para las pantallas ----------
    tarjetas: TarjetaCuestionario[] = [];
    indices: number[] = [];
    tarjetas$ = new BehaviorSubject<TarjetaCuestionario[]>([]);

    get pendientes(): TarjetaCuestionario[] {
      return this.tarjetas.filter(t => t.abierto && t.cuenta);
    }

    // Lee todo de REDCap y prepara las tarjetas. Lo usan Inicio, Encuestas y el final de cada cuestionario.
    // Si ya hay una lectura en marcha, espera y vuelve a leer: así nunca se queda con datos viejos.
    private enMarcha: Promise<void> = Promise.resolve();
    actualizar(): Promise<void> {
      this.enMarcha = this.enMarcha.catch(() => {}).then(() => this.hacerActualizar());
      return this.enMarcha;
    }

    private async hacerActualizar(): Promise<void> {
      await this.getStorage();
      await this.getPatientData();
      await this.getQuestData();
      await this.cargarFechas();
      await this.enable();
      await this.getEnableState();
      this.prepararTarjetas();
    }

    private prepararTarjetas(): void {
      const hoy = moment().startOf('day');
      const num = this.getNumQuest();
      const abiertos = this.getEnableInfo();
      this.indices = num.map((n, k) => indiceRelevante(this.periodos, hoy, n, abiertos[k] && !this.manual));
      const tiene = (id: CuestionarioId) => this.grupoSrvc.tieneCuestionario(this.tipo_primario, id);
      const mod = this.grupoSrvc.moduloEortc(this.tipo_primario);
      const def: any[] = [
        { k: 0, numero: 1, titulo: 'Cuestionario de dolor', nombre: 'Brief Pain Inventory', sigla: 'BPI', minutos: 3, ruta: '/bpi', ve: true },
        { k: 1, numero: 2, titulo: 'Cuestionario de calidad de vida', sigla: 'QLQ-C30', minutos: 4, ruta: '/qlq', ve: tiene('qlq') },
        { k: 8, numero: 9, titulo: mod ? MODULOS_EORTC[mod].nombre : '', sigla: '', minutos: 4, ruta: '/eortc', ve: !!mod },
        { k: 2, numero: 3, titulo: 'Cuestionario de síntomas', sigla: 'CTCAE', minutos: 2, ruta: '/symptoms', ve: tiene('sintomas') },
        { k: 5, numero: 6, titulo: 'Cuestionario de síntomas', sigla: 'CTCAE', minutos: 2, ruta: '/symptomsmama', ve: tiene('sintomasmama') },
        { k: 4, numero: 5, titulo: 'Calidad de vida: mama', sigla: 'QLQ-BR23', minutos: 4, ruta: '/qlqbr', ve: tiene('qlqbr') },
        { k: 6, numero: 7, titulo: 'Valoración estética', sigla: '', minutos: 4, ruta: '/estetica', ve: tiene('estetica') },
        // El Mini-Cog no cuenta como pendiente: todavía no se guarda, así que nunca se cerraría
        { k: 3, numero: 4, titulo: 'Cuestionario de memoria', sigla: 'Mini-Cog', minutos: 3, ruta: '/mini-cog', ve: true, cuenta: false },
        { k: 7, numero: 8, titulo: 'Su opinión sobre la aplicación', sigla: '', minutos: 3, ruta: '/feedback', ve: true, equipo: true }
      ];
      this.tarjetas = def.filter(d => d.ve).map(d => {
        const i = this.indices[d.k];
        const proxima = !d.equipo && i < this.periodos.length && !abiertos[d.k] ? this.periodos[i] : '';
        return {
          numero: d.numero, titulo: d.titulo, nombre: d.nombre || 'Cuestionario', sigla: d.sigla, minutos: d.minutos, ruta: d.ruta,
          abierto: abiertos[d.k], cuenta: d.cuenta !== false, proxima,
          texto: proxima ? 'A partir del ' + proxima : (d.equipo ? 'Su equipo se lo abrirá' : 'No quedan más fechas previstas')
        };
      });
      this.tarjetas$.next(this.tarjetas);
    }

}
