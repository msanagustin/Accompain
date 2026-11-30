import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { timeout } from 'rxjs/operators';
import { StorageService } from '../storage/storage.service';
import { DataService } from '../data/data.service';
import { AuthenticationService } from '../authentication/authentication.service';
import { AvisosService } from '../avisos/avisos.service';

// CAMBIO 22 (cambio 4): cierre por inactividad y registro del cierre de sesión.
//  1) Apunta en el móvil la hora de la última actividad.
//  2) Si se vuelve a la app pasados LIMITE_MIN minutos, se pide entrar de nuevo. Los borradores NO se borran.
//  3) El cierre se registra en REDCap con la hora de la última actividad. Sin conexión, se guarda y se
//     envía en el siguiente inicio de sesión.
@Injectable({ providedIn: 'root' })
export class SessionService {

  private readonly LIMITE_MIN = 30;   // a decidir con el equipo (15-30 es lo habitual con datos de salud)
  private ultimaEscritura = 0;
  private vigilando = false;
  private cerrando = false;

  constructor(
    private storage: StorageService,
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private avisosSrvc: AvisosService
  ) {}

  iniciarVigilancia(): void {
    if (this.vigilando) {
      return;
    }
    this.vigilando = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.marcarActividad(true);
      } else {
        this.comprobarCaducidad();
      }
    });
    // También con la app abierta y sin tocar (móvil olvidado encima de una mesa)
    setInterval(() => this.comprobarCaducidad(), 60000);
    document.addEventListener('pointerdown', () => this.marcarActividad(false));
    document.addEventListener('keydown', () => this.marcarActividad(false));
  }

  // Se guarda como mucho cada 15 segundos
  async marcarActividad(forzar: boolean): Promise<void> {
    const ahora = Date.now();
    if (!this.avisosSrvc.sesionAbierta || (!forzar && ahora - this.ultimaEscritura < 15000)) {
      return;
    }
    this.ultimaEscritura = ahora;
    try {
      await this.storage.setString('ultima_actividad', String(ahora));
    } catch (err) {}
  }

  private async comprobarCaducidad(): Promise<void> {
    if (!this.avisosSrvc.sesionAbierta || this.cerrando) {
      return;
    }
    const ultima = Number(await this.storage.getString('ultima_actividad'));
    if (!ultima || (Date.now() - ultima) / 60000 <= this.LIMITE_MIN) {
      return;
    }
    this.cerrando = true;
    await this.cerrarSesionAnterior();
    try { sessionStorage.setItem('sesion_caducada', '1'); } catch (e) {}
    window.location.replace('/');   // igual que al salir: la memoria queda limpia
  }

  // Cierra una sesión que quedó abierta (caducada, o la app se cerró sin pulsar "Salir")
  async cerrarSesionAnterior(): Promise<void> {
    try {
      const pendiente = await this.leer('cierre_pendiente');
      if (pendiente && await this.enviarCierre(pendiente.id, pendiente.fecha)) {
        await this.storage.removeItem('cierre_pendiente');
      }
      const id = Number(await this.storage.getString('record_id'));
      const ultima = Number(await this.storage.getString('ultima_actividad'));
      if (id && ultima) {
        const fecha = moment(ultima).format('YYYY-MM-DD HH:mm:ss');
        if (!await this.enviarCierre(id, fecha)) {
          await this.storage.setObject('cierre_pendiente', { id, fecha });
        }
      }
    } catch (err) {
      console.error('No se pudo cerrar la sesión anterior');
    }
    await this.storage.removeItem('record_id');
    await this.storage.removeItem('ultima_actividad');
  }

  // "Salir": registra el cierre (o lo deja pendiente si no hay conexión) y borra lo guardado en el móvil
  async salir(id: number): Promise<void> {
    const fecha = moment().format('YYYY-MM-DD HH:mm:ss');
    const enviado = await this.enviarCierre(id, fecha);
    const rapido = await this.storage.getString('biometria_usuario');   // es una preferencia del móvil: se conserva
    await this.storage.clear();
    if (typeof rapido === 'string' && rapido !== '') {
      await this.storage.setString('biometria_usuario', rapido);
    }
    if (!enviado) {
      await this.storage.setObject('cierre_pendiente', { id, fecha });
    }
  }

  private async enviarCierre(id: number, fecha: string): Promise<boolean> {
    try {
      const ficha: any = await this.authSrvc.getNumRegister(id).pipe(timeout(8000)).toPromise();
      const n = ficha && ficha[0] && ficha[0].num_registros !== '' ? +ficha[0].num_registros : 0;
      await this.dataSrvc.import([{
        record_id: id,
        redcap_repeat_instrument: 'seguimiento_inicio_de_sesin',
        redcap_repeat_instance: n + 1,
        registro_accion: 1,
        fecha_inicio_sesion: '',
        fecha_cerrar_sesion: fecha,
        seguimiento_inicio_de_sesin_complete: 2
      }]).pipe(timeout(8000)).toPromise();
      await this.dataSrvc.import([{ record_id: id, num_registros: n + 1 }]).pipe(timeout(8000)).toPromise();
      return true;
    } catch (err) {
      return false;
    }
  }

  private async leer(clave: string): Promise<any | null> {
    const bruto = await this.storage.getObject(clave);
    try {
      return typeof bruto === 'string' ? JSON.parse(bruto) : null;
    } catch (err) {
      return null;
    }
  }
}
