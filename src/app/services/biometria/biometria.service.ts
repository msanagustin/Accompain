import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

import { StorageService } from '../storage/storage.service';

// CAMBIO 11: entrar con huella o cara.
// Solo se guarda el NÚMERO DE USUARIO. La contraseña nunca se guarda.
// Al cerrar sesión se conserva (session.service.ts): es una preferencia del móvil.
@Injectable({
  providedIn: 'root'
})
export class BiometriaService {

  private readonly CLAVE = 'biometria_usuario';

  constructor(private storage: StorageService) {}

  // ¿Este móvil tiene huella, cara o al menos PIN/patrón? (si no tiene ninguno, no se ofrece)
  async disponible(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;   // en el navegador no
    }
    try {
      const info = await BiometricAuth.checkBiometry();
      // isAvailable = hay huella/cara configurada; deviceIsSecure = el móvil tiene PIN, patrón o contraseña
      return info.isAvailable || info.deviceIsSecure;
    } catch (err) {
      return false;
    }
  }

  // Número de usuario recordado ('' si no hay).
  // CAMBIO 23: se guarda en la base de datos nativa de la app. Antes solo en localStorage, que iOS puede
  // vaciar cuando quiera; si quedaba ahí de una versión anterior, se recupera.
  async usuarioRecordado(): Promise<string> {
    try {
      const v = await this.storage.getString(this.CLAVE);
      if (typeof v === 'string' && v !== '') {
        return v;
      }
      const antiguo = localStorage.getItem(this.CLAVE) || '';
      if (antiguo) {
        await this.activar(antiguo);
      }
      return antiguo;
    } catch (err) {
      return '';
    }
  }

  async activar(usuario: string): Promise<void> {
    try {
      await this.storage.setString(this.CLAVE, usuario);
      localStorage.removeItem(this.CLAVE);
    } catch (err) {}
  }

  async desactivar(): Promise<void> {
    try {
      await this.storage.removeItem(this.CLAVE);
      localStorage.removeItem(this.CLAVE);
    } catch (err) {}
  }

  // Muestra el cuadro del sistema. Devuelve true si la persona se ha identificado.
  async verificar(): Promise<boolean> {
    try {
      await BiometricAuth.authenticate({
        reason: 'Confirme que es usted para entrar en Accompain',
        cancelTitle: 'Cancelar',
        allowDeviceCredential: true,      // permite también el PIN o patrón del móvil
        iosFallbackTitle: 'Usar código del móvil',
        androidTitle: 'Entrar en Accompain',
        androidSubtitle: 'Use su huella, su cara o el código del móvil'
      });
      return true;
    } catch (err) {
      // cancelado, fallido o bloqueado: no se entra
      return false;
    }
  }
}
