import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';

// CAMBIO 23: abre el correo del móvil con el mensaje a soporte ya preparado. No envía nada: lo envía el paciente.
@Injectable({ providedIn: 'root' })
export class SoporteService {

  readonly correo = 'inc_accompain.hrc@salud.madrid.org';
  private ocupado = false;

  constructor(private alertCntrl: AlertController) {}

  async escribir(): Promise<void> {
    if (this.ocupado) {
      return;
    }
    this.ocupado = true;
    const asunto = 'Ayuda con la aplicación Accompain';
    const texto = 'Hola:\n\nNecesito ayuda con la aplicación.\n\nMi nombre es:\nMi teléfono es:\nLo que me pasa es:\n\n(No escriba aquí su contraseña)\n';
    const a = encodeURIComponent(this.correo);
    const s = encodeURIComponent(asunto);
    const b = encodeURIComponent(texto);
    const opciones = [`mailto:${this.correo}?subject=${s}&body=${b}`];
    if (document.documentElement.classList.contains('plt-ios')) {
      opciones.push(`googlegmail://co?to=${a}&subject=${s}&body=${b}`);   // iPhone sin Mail pero con Gmail
    }
    opciones.push(`https://mail.google.com/mail/?view=cm&fs=1&to=${a}&su=${s}&body=${b}`);   // Gmail en el navegador
    try {
      for (const url of opciones) {
        if (await this.abrir(url)) {
          return;
        }
      }
      await this.mostrarCorreo();
    } finally {
      this.ocupado = false;
    }
  }

  // Intenta abrir y espera a ver si la app pasa a segundo plano (= se ha abierto el correo)
  private abrir(url: string): Promise<boolean> {
    return new Promise(resolve => {
      let hecho = false;
      const fin = (ok: boolean) => {
        if (hecho) { return; }
        hecho = true;
        document.removeEventListener('visibilitychange', oculto);
        clearTimeout(t);
        resolve(ok);
      };
      const oculto = () => { if (document.visibilityState === 'hidden') { fin(true); } };
      document.addEventListener('visibilitychange', oculto);
      const t = setTimeout(() => fin(false), 2000);
      window.location.href = url;   // Capacitor lo pasa al sistema; la app no cambia de página
    });
  }

  private async mostrarCorreo(): Promise<void> {
    const alert = await this.alertCntrl.create({
      mode: 'ios',
      header: 'Escríbanos a este correo',
      message: this.correo,
      buttons: [
        { text: 'Cerrar', role: 'cancel' },
        { text: 'Copiar', handler: () => { if (navigator.clipboard) { navigator.clipboard.writeText(this.correo).catch(() => {}); } } }
      ]
    });
    await alert.present();
  }
}
