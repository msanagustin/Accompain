import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

// CAMBIO 11: entrar con huella o cara.
// Solo se guarda el NÚMERO DE USUARIO. La contraseña nunca se guarda.
// Se guarda en localStorage (no en StorageService) porque al cerrar sesión
// home.page.ts hace storage.clear(), y eso borraría el usuario recordado.
@Injectable({
  providedIn: 'root'
})
export class BiometriaService {

  private readonly CLAVE = 'biometria_usuario';

  constructor() {}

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

  // Número de usuario recordado ('' si no hay)
  async usuarioRecordado(): Promise<string> {
    try {
      return localStorage.getItem(this.CLAVE) || '';
    } catch (err) {
      return '';
    }
  }

  async activar(usuario: string): Promise<void> {
    try {
      localStorage.setItem(this.CLAVE, usuario);
    } catch (err) {}
  }

  async desactivar(): Promise<void> {
    try {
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
