import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import * as moment from 'moment';
import { AVISOS } from 'src/app/const/avisos';
import { StorageService } from 'src/app/services/storage/storage.service';   // CAMBIO 14.3
import { GrupoCancerService } from 'src/app/services/grupo-cancer/grupo-cancer.service';   // CAMBIO 17

// CAMBIO 10: avisos locales de apertura de cuestionarios
@Injectable({
  providedIn: 'root'
})
export class AvisosService {

  // Identificadores: 1000+i = día antes, 2000+i = mismo día, 3000+i = recordatorio,
  // donde i es la posición de la fecha (0 a 6). 9999 = prueba.
  private readonly ID_DIA_ANTES = 1000;
  private readonly ID_MISMO_DIA = 2000;
  private readonly ID_RECORDATORIO = 3000;
  private readonly ID_ABIERTO_ANTES = 4000;   // CAMBIO 15.4: 4000+k = recordatorio de cuestionario abierto antes por el médico
  private readonly ID_PRUEBA = 9999;

  private escuchando = false;

  // CAMBIO 14.3: se guardan en memoria (no en el móvil) a propósito:
  // - sesionAbierta: true solo si la paciente ha entrado en ESTA ejecución de la app.
  //   'record_id' se queda guardado al cerrar la app, así que no sirve para saber si hay sesión.
  // - destinoPendiente: pantalla a la que ir tras el login si se pulsó un aviso sin sesión.
  //   Al estar en memoria, nunca queda un destino antiguo colgado de otra vez.
  sesionAbierta = false;
  destinoPendiente: string = null;

  constructor(private router: Router, private storage: StorageService,
              private grupoSrvc: GrupoCancerService) {}   // CAMBIO 17

  // Solo en el móvil (Android/iOS). En el navegador no se hace nada.
  private get nativo(): boolean {
    return Capacitor.isNativePlatform();
  }

  // Se llama una vez al arrancar la app (app.component.ts)
  iniciar(): void {
    if (!this.nativo || this.escuchando) {
      return;
    }
    this.escuchando = true;

    // CAMBIO 14.3: al pulsar el aviso se abre Encuestas solo si hay sesión; si no, primero el login
    LocalNotifications.addListener('localNotificationActionPerformed', async () => {
      if (await this.haySesion()) {
        this.router.navigateByUrl('/tabs/quest');
      } else {
        this.destinoPendiente = '/tabs/quest';
        this.router.navigateByUrl('authentication');
      }
    });

    // Se pregunta el permiso al arrancar (solo la primera vez) y después, si procede, la prueba
    this.preguntarPermisoUnaVez().then(() => {
      if (AVISOS.modoPrueba) {
        this.avisoDePrueba();
      }
    });
  }

  // CAMBIO 14.3: hay sesión si se entró en esta ejecución y no se ha cerrado
  // (al cerrar sesión, home.page.ts hace storage.clear() y desaparece 'record_id')
  private async haySesion(): Promise<boolean> {
    if (!this.sesionAbierta) {
      return false;
    }
    try {
      const id = await this.storage.getString('record_id');
      return typeof id === 'string' && id !== '';
    } catch (err) {
      return false;
    }
  }

  // Pregunta el permiso como mucho UNA vez por instalación, al arrancar la app.
  // Si ya se preguntó (la paciente aceptó o rechazó), no vuelve a salir el cuadro.
  private readonly CLAVE_PREGUNTADO = 'avisos_permiso_preguntado';

  async preguntarPermisoUnaVez(): Promise<void> {
    if (!this.nativo) {
      return;
    }
    try {
      const actual = await LocalNotifications.checkPermissions();
      if (actual.display === 'granted') {
        return;
      }
      let yaPreguntado = false;
      try { yaPreguntado = localStorage.getItem(this.CLAVE_PREGUNTADO) === '1'; } catch (e) {}
      if (yaPreguntado) {
        return;
      }
      try { localStorage.setItem(this.CLAVE_PREGUNTADO, '1'); } catch (e) {}
      await LocalNotifications.requestPermissions();
    } catch (err) {
      console.error('Avisos: error al pedir permiso', err);
    }
  }

  // Solo comprueba; nunca muestra el cuadro
  private async tienePermiso(): Promise<boolean> {
    try {
      const actual = await LocalNotifications.checkPermissions();
      return actual.display === 'granted';
    } catch (err) {
      return false;
    }
  }

  // "A", "A y B", "A, B y C"
  private unir(nombres: string[]): string {
    if (nombres.length <= 1) {
      return nombres.join('');
    }
    return nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1];
  }

  // periodos:    las fechas 'dd/MM/yyyy' que calcula quest.service.ts (fechas())
  // numQuest:    cuántas veces ha hecho cada cuestionario [BPI, QLQ, Síntomas, MiniCog, QLQ-BR23, Síntomas mama, Estética, Feedback, Módulo EORTC]
  // tipoPrimario: 8 = mama
  // abiertos:    (CAMBIO 15.4) qué cuestionarios están habilitados, mismo orden que numQuest (getEnableInfo())
  async reprogramar(periodos: string[], numQuest: number[], tipoPrimario: any, abiertos?: boolean[]): Promise<void> {
    if (!this.nativo || !periodos || periodos.length === 0 || !numQuest) {
      return;
    }

    try {
      if (!(await this.tienePermiso())) {
        console.warn('Avisos: sin permiso de notificaciones, no se programa nada');
        return;
      }

      // 1) Se borran los avisos anteriores (los de la prueba no se tocan)
      const pendientes = await LocalNotifications.getPending();
      const antiguos = pendientes.notifications
        .filter(n => n.id >= this.ID_DIA_ANTES && n.id < this.ID_PRUEBA)
        .map(n => ({ id: n.id }));
      if (antiguos.length > 0) {
        await LocalNotifications.cancel({ notifications: antiguos });
      }

      // 2) Qué cuestionarios le tocan a esta paciente y cuál es la siguiente fecha de cada uno.
      //    La siguiente fecha de un cuestionario es periodos[veces que ya lo ha hecho].
      // CAMBIO 17: qué cuestionarios aplican lo decide la configuración por grupo (const/grupos-cancer.ts)
      const tiene = (id: any) => this.grupoSrvc.tieneCuestionario(tipoPrimario, id);
      // k = posición del cuestionario en numQuest / abiertos (CAMBIO 15.4)
      const cuestionarios = [
        { k: 0, n: numQuest[0], nombre: AVISOS.nombres.bpi,      aplica: tiene('bpi') },
        { k: 1, n: numQuest[1], nombre: AVISOS.nombres.qlq,      aplica: tiene('qlq') },
        { k: 2, n: numQuest[2], nombre: AVISOS.nombres.sintomas, aplica: tiene('sintomas') },
        { k: 4, n: numQuest[4], nombre: AVISOS.nombres.qlqbr,    aplica: tiene('qlqbr') },
        { k: 5, n: numQuest[5], nombre: AVISOS.nombres.sintomas, aplica: tiene('sintomasmama') },
        { k: 6, n: numQuest[6], nombre: AVISOS.nombres.estetica, aplica: tiene('estetica') },
        // CAMBIO 20: módulo EORTC. Mismas fechas que el QLQ-C30, así que va en el mismo aviso que él.
        { k: 8, n: numQuest[8], nombre: AVISOS.nombres.modulo,   aplica: !!this.grupoSrvc.moduloEortc(tipoPrimario) }
      ];

      const ahora = moment();
      const lista: any[] = [];
      const fechaApertura = (i: number) => moment(periodos[i], 'DD/MM/YYYY')
        .hour(AVISOS.hora).minute(AVISOS.minuto).second(0).millisecond(0);

      // CAMBIO 15.4: "abierto antes de tiempo" = habilitado y su fecha de apertura por calendario aún no ha llegado
      // (si la fecha ya pasó, es la apertura normal por calendario y no cambia nada)
      const adelantados: { k: number, nombre: string }[] = [];

      // Se agrupan por fecha: {posición de la fecha: [nombres]}
      const porFecha: { [i: number]: string[] } = {};
      cuestionarios.forEach(c => {
        if (c.aplica && c.n >= 0 && c.n < periodos.length) {
          const apertura = fechaApertura(c.n);
          if (abiertos && abiertos[c.k] === true && apertura.isValid() && apertura.isAfter(ahora)) {
            adelantados.push({ k: c.k, nombre: c.nombre });   // sin aviso de día antes / mismo día
            return;
          }
          (porFecha[c.n] = porFecha[c.n] || []).push(c.nombre);
        }
      });

      // CAMBIO 15.4: un solo recordatorio para los abiertos antes, dentro de recordatorioDias días desde hoy
      if (adelantados.length > 0 && AVISOS.recordatorioDias > 0) {
        const nombresAdelantados = this.unir(adelantados.map(a => a.nombre));
        const momento = moment().add(AVISOS.recordatorioDias, 'days')
          .hour(AVISOS.hora).minute(AVISOS.minuto).second(0).millisecond(0);
        lista.push({
          id: this.ID_ABIERTO_ANTES + adelantados[0].k,
          title: AVISOS.titulo,
          body: AVISOS.textoRecordatorio(nombresAdelantados),
          schedule: { at: momento.toDate() }
        });
        console.log('Avisos: abiertos antes por el médico:', nombresAdelantados);
      }

      // 3) Se crean los avisos de cada fecha

      Object.keys(porFecha).forEach(clave => {
        const i = Number(clave);
        const nombres = this.unir(porFecha[i]);
        const apertura = fechaApertura(i);
        if (!apertura.isValid()) {
          return;
        }

        const anadir = (id: number, momento: moment.Moment, texto: string) => {
          if (momento.isAfter(ahora)) {   // solo avisos futuros
            lista.push({ id, title: AVISOS.titulo, body: texto, schedule: { at: momento.toDate() } });
          }
        };

        if (AVISOS.avisarDiaAntes) {
          anadir(this.ID_DIA_ANTES + i, apertura.clone().subtract(1, 'days'), AVISOS.textoDiaAntes(nombres));
        }
        if (AVISOS.avisarMismoDia) {
          anadir(this.ID_MISMO_DIA + i, apertura, AVISOS.textoMismoDia(nombres));
        }
        if (AVISOS.recordatorioDias > 0) {
          anadir(this.ID_RECORDATORIO + i, apertura.clone().add(AVISOS.recordatorioDias, 'days'), AVISOS.textoRecordatorio(nombres));
        }
      });

      if (lista.length > 0) {
        await LocalNotifications.schedule({ notifications: lista });
      }
      console.log('Avisos programados:', lista.length);

      // Para comprobar cuándo saltarán: se escribe cada uno en Logcat (filtra por "Aviso programado")
      const prog = await LocalNotifications.getPending();
      prog.notifications.forEach(n => console.log('Aviso programado:', n.id, n.schedule && n.schedule.at, '|', n.body));
    } catch (err) {
      // Un fallo en los avisos nunca debe afectar al resto de la app
      console.error('Avisos: error al programar', err);
    }
  }

  // Modo prueba: un aviso dentro de AVISOS.minutosPrueba minutos
  async avisoDePrueba(): Promise<void> {
    if (!this.nativo || !(await this.tienePermiso())) {
      return;
    }
    try {
      await LocalNotifications.schedule({
        notifications: [{
          id: this.ID_PRUEBA,
          title: AVISOS.titulo,
          body: AVISOS.textoMismoDia(AVISOS.nombres.bpi + ' y ' + AVISOS.nombres.qlq),
          schedule: { at: moment().add(AVISOS.minutosPrueba, 'minutes').toDate() }
        }]
      });
      console.log('Aviso de prueba programado');
    } catch (err) {
      console.error('Avisos: error en el aviso de prueba', err);
    }
  }
}
