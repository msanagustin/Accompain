import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { QuestControl } from 'src/app/interfaces/quest-control';
import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { PatientService } from '../patient/patient.service';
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
    private dataSrvc: DataService) { 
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

  getEnableState(){
    return new Promise <any>((resolve) =>{
      this.patientSrvc.getControlQuest(this.id).subscribe(data => {
                console.log("data", data);

        // this.control_feedback = data[0].feedback;
        if (data[0].control_manual === '0'){
          this.control_enable = data[0].control_manual;
          console.log("data", data)

        }else{
          if (data[0].control_bpi === '0'){
            this.isenabledBPI = false;
          } else {
            this.isenabledBPI = true;
          }
      
          if (data[0].control_qlq === '0'){
            this.isenabledQLQ = false;
          } else {
            this.isenabledQLQ = true;
          }
      
          if (data[0].control_sintomas === '0'){
            this.isenabledSymp = false;
          } else {
            this.isenabledSymp = true;
          }

          if (data[0].control_mini_cog === '0'){
            this.isenabledMC = false;
          } else {
            this.isenabledMC = true;
          }

          if (data[0].control_qlqbr === '0'){
            this.isenabledQLQbr = false;
          } else {
            this.isenabledQLQbr = true;
          }
          if (data[0].control_sintomasmama === '0'){
            this.isenabledSympmama = false;
          } else {
            this.isenabledSympmama = true;
          }
          if (data[0].control_estetica === '0'){
            this.isenabledEstetica = false;
          } else {
            this.isenabledEstetica = true;
          }
          if (data[0].control_feedback === '0'){
            this.isenabledFeedback = false;
          } else {
            this.isenabledFeedback = true;
          }
          // CAMBIO 20: misma codificación que control_qlq
          this.hayControlModulo = data[0].control_modulo !== undefined;
          if (data[0].control_modulo === '0'){
            this.isenabledModulo = false;
          } else if (this.hayControlModulo) {
            this.isenabledModulo = true;
          }

          this.control_enable = data[0].control_manual;
        }
        resolve(null);
      });
    });
  }

  postEnableState(){
    var enabledBPI: string;
    var enabledQLQ: string;
    var enabledSymp: string;
    var enabledMC: string;
    var enabledQLQbr: string;
    var enabledSympmama: string;
    var enabledEstetica: string;
    var enabledFeedback: string;

    if(this.isenabledBPI){
      enabledBPI = '1';
    }else{
      enabledBPI = '0';
    }
    if(this.isenabledQLQ){
      enabledQLQ = '1';
    }else{
      enabledQLQ = '0';
    }
    if(this.isenabledSymp){
      enabledSymp = '1';
    }else{
      enabledSymp = '0';
    }
    if(this.isenabledMC){
      enabledMC = '1';
    }else{
      enabledMC = '0';
    }
    if(this.isenabledQLQbr){
      enabledQLQbr = '1';
    }else{
      enabledQLQbr = '0';
    }
    if(this.isenabledSympmama){
      enabledSympmama = '1';
    }else{
      enabledSympmama = '0';
    }
    if(this.isenabledEstetica){
      enabledEstetica = '1';
    }else{
      enabledEstetica = '0';
    }
    if(this.isenabledFeedback){
      enabledFeedback = '1';
    }else{
      enabledFeedback = '0';
    }

    const data: QuestControl[] = [];
      const mensaje: QuestControl = {
        record_id: this.id,
        //feedback: this.control_feedback,
        control_manual: this.control,
        control_bpi: enabledBPI,
        control_qlq: enabledQLQ,
        control_sintomas: enabledSymp,
        control_mini_cog: enabledMC,
        control_qlqbr: enabledQLQbr,
        control_sintomasmama: enabledSympmama,
        control_estetica: enabledEstetica,
        control_feedback: enabledFeedback,
        control_cuestionarios_complete: '2'
      };
      if (this.hayControlModulo) {
        mensaje.control_modulo = this.isenabledModulo ? '1' : '0';   // CAMBIO 20
      }
      data.push(mensaje);

      if (this.control_enable !== 'undefined') {
        this.dataSrvc.import(data).subscribe((res) => {
        });
      }
  }

  blockQuest(quest: number){
    if(quest === 1){
      this.isenabledBPI = false;
    }else if(quest === 2){
      this.isenabledQLQ = false;
    }else if(quest === 3){
      this.isenabledSymp = false;
    }else if(quest === 4){
      this.isenabledMC = false;
    }else if(quest === 5){
      this.isenabledQLQbr = false;
    }else if(quest === 6){
      this.isenabledSympmama = false;
    }else if(quest === 7){
      this.isenabledEstetica = false;
    }else if(quest === 8){
      this.isenabledFeedback = false;
    }else if(quest === 9){
      this.isenabledModulo = false;   // CAMBIO 20 (módulo EORTC; posición 8 de los arrays)
  }
    
  }

  loadQuestBadge(){
    if (this.isenabledBPI===false && this.isenabledQLQ===false && this.isenabledSymp===false && this.isenabledMC===false && this.isenabledQLQbr===false && this.isenabledSympmama===false, this.isenabledEstetica = false &&  this.isenabledFeedback === false){
      return false;
    } else {
      return true;
    }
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
              if (data[0].num_feedback === '') {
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
    
        const today = moment(this.todayDate, 'DD-MM-YYYY');
    
        // Validamos cada periodo
        for (let i = 0; i < this.periodos.length - 1; i++) {
          const periodStart = moment(this.periodos[i], 'DD-MM-YYYY');
          const periodEnd = moment(this.periodos[i + 1], 'DD-MM-YYYY');
    
          if (!today.isValid() || !periodStart.isValid() || !periodEnd.isValid()) {
            console.error(`Fechas inválidas para el periodo ${i + 1}:`, { today, periodStart, periodEnd });
            continue;
          }
    
          if (today.isBetween(periodStart, periodEnd, 'days', '[)')) {
            console.log(`Hoy está en el rango del Periodo ${i + 1}.`);
            
            // Ejemplo: Lógica específica para cada periodo
            this.isenabledBPI = this.numBPI <= i;
            this.isenabledQLQ = this.numQLQ <= i;
            this.isenabledSymp = this.numSymp <= i;
            this.isenabledSympmama = this.numSymp <= i;
            this.isenabledMC = this.numMC <= i;
            this.isenabledEstetica = (this.numEstetica <= i );  
            this.isenabledQLQbr = (this.numQLQbr <= i ); 
            this.isenabledFeedback = (this.numFeedback <= i );         //&& this.tipo_primario === 8);
            this.isenabledModulo = (this.numModulo <= i );   // CAMBIO 20: mismos periodos que el QLQ-C30
            console.log("isenabledQLQbr:", this.isenabledQLQbr, "numQLQbr:", this.numQLQbr, "tipo_primario:", this.tipo_primario);
    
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
