import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BackgroundRunner } from '@capacitor/background-runner';
import { environment } from 'src/environments/environment';

// CAMBIO 16: comunica la app con el script de segundo plano (src/runners/runner.js).
// Nunca bloquea ni rompe el login/logout: cualquier fallo solo se escribe en consola.
@Injectable({
  providedIn: 'root'
})
export class RunnerService {

  private readonly LABEL = 'io.ionic.accompain.v2.check';   // igual que en capacitor.config.json

  // Al iniciar sesión: el script necesita saber de quién y dónde consultar
  async guardarUsuario(id: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;   // en ionic serve no existe el segundo plano
    }
    try {
      await BackgroundRunner.dispatchEvent({
        label: this.LABEL,
        event: 'guardarUsuario',
        details: { id, url: environment.redcapUrl, token: environment.redcapToken }
      });
    } catch (e) {
      console.log('Runner: no se pudo guardar el usuario', e);
    }
  }

  // Al cerrar sesión: deja de consultar
  async borrarUsuario(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await BackgroundRunner.dispatchEvent({ label: this.LABEL, event: 'borrarUsuario', details: {} });
    } catch (e) {
      console.log('Runner: no se pudo borrar el usuario', e);
    }
  }
}
