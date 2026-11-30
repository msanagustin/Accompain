import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import * as moment from 'moment';
import { QuestService } from '../services/quest/quest.service';
import { TabsPage } from '../tabs/tabs.page';
import { AvisosService } from '../services/avisos/avisos.service';   // CAMBIO 10
import { GrupoCancerService } from '../services/grupo-cancer/grupo-cancer.service';   // CAMBIO 17
import { CuestionarioId } from '../const/grupos-cancer';                              // CAMBIO 17
import { MODULOS_EORTC, ModuloEortc } from '../shared/eortc/modulos-eortc';           // CAMBIO 20
import { Patient } from '../redcap_interfaces/patient'; //para coger el tipo_primario

@Component({
  selector: 'app-quest',
  templateUrl: 'quest.page.html',
  styleUrls: ['quest.page.scss']
})

export class QuestPage implements OnInit, OnDestroy {

  todayDate: string;

  periodoQLQ: string ='Calculando..';
  periodoBPI: string ='Calculando..';
  periodoSymp: string ='Calculando..';
  periodoMC: string = 'Calculando..';
  periodoQLQbr: string ='Calculando..';
  periodoSympmama: string ='Calculando..';
  periodoEstetica: string ='Calculando..';
  periodoFeedback: string ='Calculando..';
  periodoModulo: string ='Calculando..';   // CAMBIO 20

  periodos: any;
  numQuest: any; //BPI/QLQ/Symp/MC/QLQbr/mama/estetica
  enableCheck: boolean[] = [false,false,false,false,false,false,false,false,false]; //BPI/QLQ/Symp/MC/QLQbr/mama/estetica/feedback/modulo EORTC (CAMBIO 20)
  patient: Patient; // Variable para almacenar los datos del paciente, incluyendo `tipo_primario`

  tipoPrimario: any; // Nueva variable para almacenar tipo_primario
  //primarios: any;


  constructor(
    private questSrvc: QuestService,
    private questTabs: TabsPage,
    private avisosSrvc: AvisosService,   // CAMBIO 10
    private grupoSrvc: GrupoCancerService,   // CAMBIO 17
    private router: Router   // CAMBIO 21
    // private questPatient: Patient

    ) {
    this.todayDate = moment().format('DD/MM/YYYY');
  }

  // CAMBIO 17: qué cuestionarios ve este paciente, según su grupo de cáncer (const/grupos-cancer.ts)
  tiene(id: CuestionarioId): boolean {
    return this.grupoSrvc.tieneCuestionario(this.tipoPrimario, id);
  }

  // CAMBIO 20: módulo EORTC específico de este paciente (null = no tiene)
  get moduloEortc(): ModuloEortc | null {
    const codigo = this.tipoPrimario !== undefined ? this.grupoSrvc.moduloEortc(this.tipoPrimario) : null;
    return codigo ? MODULOS_EORTC[codigo] : null;
  }
  // ngOnInit() {
  //   // Obtener los datos del paciente
  //   this.questSrvc.getStorage().then(() => {
  //     // Aquí obtenemos el paciente 
  //     this.questSrvc.getPatientData().then((patientData: Patient) => {
  //       this.patient = patientData; // Guardar los datos del paciente
  //       this.tipoPrimario = this.patient.tipo_primario; // Acceder al `tipo_primario`

  //       // Obtener los datos del cuestionario
  //       this.questSrvc.getQuestData().then(data => {
  //         this.periodos = data;
  //         this.questSrvc.enable().then(() => {
  //           this.numQuest = this.questSrvc.getNumQuest();
  //           this.periodo();
            
  //           // Control manual de los cuestionarios
  //           this.questSrvc.getEnableState().then(() => {
  //             this.enableCheck = this.questSrvc.getEnableInfo();
  //             this.questTabs.questBadge();
  //           });
  //         });
  //       });
  //     });
  //   });
  // }


  // CAMBIO 21: todo se carga en un único sitio (cargar): al entrar en Encuestas, al volver de un
  // cuestionario y al refrescar. Así el estado que se ve es siempre el de REDCap.
  private cargando = false;
  private repetir = false;
  private rutaSub: Subscription;

  ngOnInit() {
    this.rutaSub = this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd && e.urlAfterRedirects.startsWith('/tabs/quest')) {
        this.cargar();
      }
    });
  }

  ngOnDestroy() {
    if (this.rutaSub) {
      this.rutaSub.unsubscribe();
    }
  }

  async cargar(): Promise<void> {
    if (this.cargando) {
      this.repetir = true;   // ya hay una carga en marcha: se repite al acabar, con los datos nuevos
      return;
    }
    this.cargando = true;
    try {
      await this.questSrvc.getStorage();
      const paciente = await this.questSrvc.getPatientData();
      this.tipoPrimario = Array.isArray(paciente) ? paciente[0].tipo_primario : paciente.tipo_primario;
      this.periodos = await this.questSrvc.getQuestData();
      await this.questSrvc.enable();
      await this.questSrvc.getEnableState();
      this.numQuest = this.questSrvc.getNumQuest();
      this.enableCheck = this.questSrvc.getEnableInfo();
      this.periodo();
      this.questTabs.questBadge();
      this.actualizarAvisos();   // CAMBIO 10
    } catch (err) {
      console.error('No se pudieron cargar los cuestionarios:', err);
    } finally {
      this.cargando = false;
      if (this.repetir) {
        this.repetir = false;
        this.cargar();
      }
    }
  }

  // Qué se dice cuando un cuestionario está cerrado
  textoCerrado(periodo: string): string {
    if (!periodo || periodo === 'Calculando..') {
      return 'Cargando…';
    }
    return periodo === 'CERRADO' ? 'Ya lo ha completado todas las veces previstas.' : 'Disponible a partir del: ' + periodo;
  }

  // ¿Tiene este paciente algo que hacer?
  get hayDisponibles(): boolean {
    const e = this.enableCheck;
    return e[0] || (e[1] && this.tiene('qlq')) || (e[2] && this.tiene('sintomas')) || e[3]
      || (e[4] && this.tiene('qlqbr')) || (e[5] && this.tiene('sintomasmama')) || (e[6] && this.tiene('estetica'))
      || e[7] || (!!this.moduloEortc && e[8]);
  }

  //ESTO FUNCIONA POR LO MENOS
  // ngOnInit() {
  //   //console.log("hola")
  //   this.questSrvc.getPatientData().then(data => {
  //     //this.tipoPrimario = data;
  //     this.tipoPrimario = Array.isArray(data) ? data[0].tipo_primario : data.tipo_primario; // 13-nov
  //     console.log("tipoPrimario en quest.page.ts:", this.tipoPrimario); // Verificación
  //   });
    
  //   this.questSrvc.getStorage().then(data => {

  //     // Obtener datos del paciente
  //     //this.questSrvc.getPatientData().then(data => {
  //       //this.tipoPrimario = data;

  //     this.questSrvc.getQuestData().then(data => {
  //       this.periodos = data;
  //       console.log(this.periodos)
  //       this.questSrvc.enable().then(data => {
  //         this.numQuest = this.questSrvc.getNumQuest();    //13 nov
  //         console.log("numQuest:", this.numQuest);
  //         if (Array.isArray(this.numQuest) && typeof this.numQuest[4] === 'number') {
  //           console.log("numQuest[4]:", this.numQuest[4]);
  //         } else {
  //           console.warn("numQuest no es un array válido o numQuest[4] no es un número.");
  //         }
  //         //this.periodos();
          
  //         //Función encargada del control manual
  //         this.questSrvc.getEnableState().then(data => {
  //           this.enableCheck=this.questSrvc.getEnableInfo();            
  //           this.questTabs.questBadge();
  //         });
  //         });
  //       });
  //     });
  // }
  // } 

  
  // ngOnInit() {
  //   // Primero obtenemos `tipoPrimario` y luego llamamos a `enable()`
  //   this.questSrvc.getPatientData().then(data => {
  //     this.tipoPrimario = Array.isArray(data) ? data[0].tipo_primario : data.tipo_primario;
  //     console.log("tipoPrimario asignado en quest.page.ts:", this.tipoPrimario); // Verificación de asignación correcta
  
  //     // Llamamos a `enable()` después de asegurar que `tipoPrimario` está definido
  //     this.questSrvc.enable().then(enableData => {
  //       this.enableCheck = enableData;
  //       console.log("Estados de habilitación de los cuestionarios:", this.enableCheck); // Verificación
  //       this.questTabs.questBadge();
  //     });
  //   }).catch(error => {
  //     console.error("Error al obtener los datos del paciente:", error);
  //   });
  // }
  
  // CAMBIO 10: reprograma los avisos con las fechas y los cuestionarios hechos hasta ahora
  private actualizarAvisos(): void {
    // CAMBIO 15.4: se pasan también los cuestionarios habilitados (por si el médico abrió alguno antes)
    this.enableCheck = this.questSrvc.getEnableInfo();
    this.avisosSrvc.reprogramar(this.periodos, this.numQuest, this.tipoPrimario, this.enableCheck);
  }

  ionViewWillEnter(){
    this.cargar();
  }

  ionViewDidLeave(){
    this.questSrvc.postEnableState();
  }

  refresh(event) {
    this.cargar().then(() => {
      if (event) {
        event.target.complete();
      }
    });
  }
// tipoPrimario(){
//   if (this.tipoPrimariobr===8)
//     this.tipoPrimariobr = this.primarios[]
// }else{
//     this.tipoPrimariobr = 'CERRADO';
//   }
// }
  //Renderiza la fecha de disponibilidad cuando el cuestionario esté bloqueado
  periodo(){
    //console.log("numQuest[4]:", this.numQuest[4], "tipoPrimario:", this.tipoPrimario); // <-- Aquí
    

    if (this.numQuest[0]<7){
      this.periodoBPI = this.periodos[this.numQuest[0]];
    }else{
      this.periodoBPI = 'CERRADO';
    }

    if (this.numQuest[1]<7){
      this.periodoQLQ = this.periodos[this.numQuest[1]];
    }else{
      this.periodoQLQ = 'CERRADO';
    }
    
    if (this.numQuest[2]<7){
      this.periodoSymp = this.periodos[this.numQuest[2]];
    }else{
      this.periodoSymp = 'CERRADO';
    }

    if (this.numQuest[3]<7){
      this.periodoMC = this.periodos[this.numQuest[3]];
    }else{
      this.periodoMC = 'CERRADO';
    }

  console.log("numquest4 es: ", this.numQuest[4], "tipo primario;", this.tipoPrimario);
    if (this.numQuest[4]<7 && Number(this.tipoPrimario) === 8){
      this.periodoQLQbr = this.periodos[this.numQuest[4]];
      console.log("numquest4 es: ", this.numQuest[4], "tipo primario;", this.tipoPrimario);
      console.log("periodo qlqbr", this.periodoQLQbr);
    }else{
      this.periodoQLQbr = 'CERRADO';
    }

    if (this.numQuest[5]<7){
      this.periodoSympmama = this.periodos[this.numQuest[5]];
      console.log('enableCheck para symptomsmama:', this.enableCheck[5]);

    }else{
      this.periodoSympmama = 'CERRADO';
    }
  
    console.log("numquest6 es: ", this.numQuest[6], "tipo primario;", this.tipoPrimario);

    if (this.numQuest[6]<7){
      this.periodoEstetica = this.periodos[this.numQuest[6]];
      console.log('enableCheck para estetica:', this.enableCheck[6]);

    }else{
      this.periodoEstetica = 'CERRADO';
    }

    if (this.numQuest[7]<7){
      this.periodoFeedback = this.periodos[this.numQuest[7]];
      console.log('enableCheck para feedback:', this.enableCheck[7]);

    }else{
      this.periodoFeedback = 'CERRADO';
    }

    // CAMBIO 20: módulo EORTC, mismas fechas que el QLQ-C30
    if (this.numQuest[8]<7){
      this.periodoModulo = this.periodos[this.numQuest[8]];
    }else{
      this.periodoModulo = 'CERRADO';
    }

    //console.log("tipoPrimario:", this.tipoPrimario);
    //console.log("numQuest[4]:", this.numQuest[4]);
    // Solo habilitar el cuestionario QLQ-BR23 si el tipoPrimario es 8 (cáncer de mama)
    // if (Array.isArray(this.numQuest) && Array.isArray(this.periodos)) {
    //   if (this.numQuest[4] <7 && this.tipoPrimario === 8) { 
    //   //if (this.tipoPrimario === 8) {
    //     this.periodoQLQbr = this.periodos[this.numQuest[4]];
    //     this.enableCheck[4] = true; // Habilitar QLQ-BR23
    //   } else {
    //     this.periodoQLQbr = 'CERRADO';
    //     this.enableCheck[4] = false; // Deshabilitar QLQ-BR23
    //     }
    //     console.log("Estado de enableCheck[4]:", this.enableCheck[4]); // Verificación final
    //   } else {
    //     console.warn("numQuest o periodos no son arreglos válidos.");
    
  
   // } else {
     // this.periodoQLQbr = 'NO DISPONIBLE';
      //this.enableCheck[4] = false; // Deshabilitar QLQ-BR23
  // Si no es cáncer de mama, el cuestionario no está disponible
  console.log("periodoQLQbr:", this.periodoQLQbr, "numQuest[4]:", this.numQuest[4], "tipoPrimario:", this.tipoPrimario);
  console.log('enableCheck para symptomsmama:', this.enableCheck[5]);

}

  }


    /* if (this.numQuest[4]<7){
      this.periodoQLQbr = this.periodos[this.numQuest[4]];
    }else{
      this.periodoQLQbr = 'CERRADO';
    }
  }

} */

