import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { QuestControl } from 'src/app/interfaces/quest-control';
import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { PatientService } from '../patient/patient.service';
import { GrupoCancerService } from '../grupo-cancer/grupo-cancer.service';   // CAMBIO 21
import { CuestionarioId } from 'src/app/const/grupos-cancer';
import { StorageService } from '../storage/storage.service';
import { Patient } from 'src/app/redcap_interfaces/patient'; //yo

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
        console.log('>> QuestService')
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
        console.log("Datos recibidos de getPatient:", patientData); // Verifica la estructura de los datos

        // Comprueba si `patientData` es un array y accede al campo según su estructura
        // if (Array.isArray(patientData) && patientData.length > 0 && patientData[0].tipo_primario !== undefined) {
        //   // Si `patientData` es un array y contiene `tipo_primario`
        //   this.primario = patientData[0].tipo_primario;
        //   console.log("Valor de this.primario:", this.primario); // Verificación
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
      //       console.log("Valor de this.primario:", this.primario);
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
      //   console.log("Valor de this.primario:", this.primario); // Verificación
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
    console.log("datos", datos);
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

  // CAMBIO 21: hay aviso "!" solo si ESTE paciente tiene algún cuestionario abierto.
  // El Mini-Cog no cuenta: todavía no se guarda, así que nunca se cerraría.
  loadQuestBadge(){
    const tiene = (id: CuestionarioId) => this.grupoSrvc.tieneCuestionario(this.tipo_primario, id);
    return this.isenabledBPI
      || (this.isenabledQLQ && tiene('qlq'))
      || (this.isenabledSymp && tiene('sintomas'))
      || (this.isenabledSympmama && tiene('sintomasmama'))
      || (this.isenabledQLQbr && tiene('qlqbr'))
      || (this.isenabledEstetica && tiene('estetica'))
      || (this.isenabledModulo && !!this.grupoSrvc.moduloEortc(this.tipo_primario))
      || this.isenabledFeedback;
  }

  //Sacamos la fecha de inicio de tratamiento
  getQuestData(){
    return new Promise <any>((resolve) =>{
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
        });
    }); 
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
    
    enable() {
      return new Promise<any>((resolve) => {
        if (!this.periodos || this.periodos.length < 7) {
          console.error('No hay suficientes periodos definidos:', this.periodos);
          resolve(null);
          return;
        }
    
        const today = moment().startOf('day');   // CAMBIO 21: la fecha de hoy, no la del arranque de la app
    
        // CAMBIO 21: fuera de todo periodo, cerrado (antes se quedaba el valor anterior)
        this.isenabledBPI = this.isenabledQLQ = this.isenabledSymp = this.isenabledMC = false;
        this.isenabledQLQbr = this.isenabledSympmama = this.isenabledEstetica = this.isenabledModulo = false;

        // Cada periodo va desde su fecha hasta la siguiente. El último (12 meses) no tiene siguiente:
        // queda abierto hasta que el paciente lo complete (CAMBIO 21; antes no se abría nunca).
        for (let i = 0; i < this.periodos.length; i++) {
          const inicio = moment(this.periodos[i], 'DD-MM-YYYY');
          const fin = i + 1 < this.periodos.length ? moment(this.periodos[i + 1], 'DD-MM-YYYY') : null;

          if (!today.isValid() || !inicio.isValid() || (fin && !fin.isValid())) {
            console.error(`Fechas inválidas para el periodo ${i + 1}`);
            continue;
          }

          if (today.isSameOrAfter(inicio, 'day') && (!fin || today.isBefore(fin, 'day'))) {
            this.isenabledBPI = this.numBPI <= i;
            this.isenabledQLQ = this.numQLQ <= i;
            this.isenabledSymp = this.numSymp <= i;
            this.isenabledSympmama = this.numSympmama <= i;   // CAMBIO 21: antes miraba numSymp
            this.isenabledMC = this.numMC <= i;
            this.isenabledEstetica = this.numEstetica <= i;
            this.isenabledQLQbr = this.numQLQbr <= i;
            this.isenabledModulo = this.numModulo <= i;   // CAMBIO 20: mismos periodos que el QLQ-C30
            break;
          }
        }

        // Devuelve el estado habilitado/deshabilitado
        const datos = [this.isenabledBPI, this.isenabledQLQ, this.isenabledSymp, this.isenabledMC, this.isenabledQLQbr, this.isenabledSympmama, this.isenabledEstetica, this.isenabledFeedback, this.isenabledModulo];
        resolve(datos);
      });
    }
    
  //Teniendo en cuenta las fechas, des/habilita el cuestionario
  // enable() {
  //   return new Promise <any>((resolve) =>{
  //     
  //     const today = moment(this.todayDate, 'DD-MM-YYYY');
  //     if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[0],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[1],'DD-MM-YYYY'))){
  //       //Periodo 1
  //       //BPI
  //       if(this.numBPI === 0){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ === 0){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp === 0){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC === 0){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ_BR23 MAMA
  //       if((this.numQLQbr === 0) && (this.patient.tipo_primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     } else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[1],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[2],'DD-MM-YYYY'))){
  //       //Periodo 2
  //       //BPI
  //       if(this.numBPI <= 1){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 1){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 1){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 1){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23 MAMA
  //       if((this.numQLQbr <= 1) && (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     }else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[2],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[3],'DD-MM-YYYY'))){
  //       //Periodo 3
  //       //BPI
  //       if(this.numBPI <= 2){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 2){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 2){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 2){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23 MAMA
  //       if((this.numQLQbr <= 2) && (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     }else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[3],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[4],'DD-MM-YYYY'))){
  //       //Periodo 4
  //       //BPI
  //       if(this.numBPI <= 3){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 3){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 3){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 3){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23
  //       if((this.numQLQbr <= 3)&& (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     }else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[4],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[5],'DD-MM-YYYY'))){
  //       //Periodo 5
  //       //BPI
  //       if(this.numBPI <= 4){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 4){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 4){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 4){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23
  //       if((this.numQLQbr <= 4) && (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     }else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[5],'DD-MM-YYYY')) && (moment(this.todayDate,'DD-MM-YYYY') < moment(this.periodos[6],'DD-MM-YYYY'))){
  //       //Periodo 6
  //       //BPI
  //       if(this.numBPI <= 5){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 5){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 5){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 5){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23
  //       if((this.numQLQbr <= 5) && (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     } else if ((moment(this.todayDate,'DD-MM-YYYY') >= moment(this.periodos[6],'DD-MM-YYYY'))){
  //       //Periodo 7
  //       //BPI
  //       if(this.numBPI <= 6){
  //         this.isenabledBPI=true;
  //       }else{
  //         this.isenabledBPI=false;
  //       }
  //       //QLQ
  //       if(this.numQLQ <= 6){
  //         this.isenabledQLQ=true;
  //       }else{
  //         this.isenabledQLQ=false;
  //       }
  //       //Symptoms
  //       if(this.numSymp <= 6){
  //         this.isenabledSymp=true;
  //       }else{
  //         this.isenabledSymp=false;
  //       }
  //       //Mini-Cog
  //       if(this.numMC <= 6){
  //         this.isenabledMC=true;
  //       }else{
  //         this.isenabledMC=false;
  //       }
  //       //QLQ-BR23
  //       if((this.numQLQbr <= 6) && (this.primario === 8)){
  //         this.isenabledQLQbr=true;
  //       }else{
  //         this.isenabledQLQbr=false;
  //       }
  //     }
  //     const datos = [this.isenabledBPI,this.isenabledQLQ,this.isenabledSymp,this.isenabledMC,this.isenabledQLQbr];
  //     resolve(datos);
  //   });
  // }

}
