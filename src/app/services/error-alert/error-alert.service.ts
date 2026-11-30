import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';

// Aviso ÚNICO de "no se ha podido enviar a REDCap", compartido por todos los formularios y cuestionarios.
// Diálogo nativo estilo iOS (como "¿Activar notificaciones?"): sin colores, sin rojo y sin iconos.
@Injectable({
  providedIn: 'root'
})
export class ErrorAlertService {

  private abierta = false;   // evita apilar dos avisos iguales si llegan dos errores seguidos

  constructor(private alertCtrl: AlertController) {}

  // Se muestra cuando REDCap no confirma el envío.
  // "reintentar" es la MISMA función de envío del formulario: no se duplica lógica. Como los contadores
  // (num_qlq, num_modulo…) solo suben cuando REDCap confirma, el reintento usa la misma instancia
  // repetible y no crea registros repetidos.
  // "cabecera" permite adaptar el título (por ejemplo, en mensajes no hay "respuestas").
  // "error" (CAMBIO 21): si el servidor ha respondido pero no acepta los datos, no se culpa a la conexión.
  async envioFallido(reintentar: () => void, cabecera: string = 'No se han podido enviar las respuestas', error?: any) {
    if (this.abierta) {
      return;
    }
    this.abierta = true;
    const alert = await this.alertCtrl.create({
      mode: 'ios',
      backdropDismiss: false,
      header: cabecera,
      message: this.esFalloDeConexion(error)
        ? 'Compruebe su conexión a internet e inténtelo de nuevo. Sus respuestas siguen en la pantalla.'
        : 'Ha habido un problema al guardar. No es culpa suya ni de su conexión. Puede reintentarlo; si se repite, escriba a inc_accompain.hrc@salud.madrid.org.',
      buttons: [
        { text: 'Más tarde', role: 'cancel' },
        { text: 'Reintentar', handler: () => { reintentar(); } }
      ]
    });
    alert.onDidDismiss().then(() => { this.abierta = false; });
    await alert.present();
  }

  // Sin respuesta del servidor (status 0) o tiempo agotado = conexión
  private esFalloDeConexion(error: any): boolean {
    return !error || error.status === 0 || error.name === 'TimeoutError';
  }
}
